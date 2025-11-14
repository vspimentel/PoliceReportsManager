<?php

namespace Tests\Feature\API;

use App\Models\Person;
use App\Models\PersonUnit;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PeopleAPITest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->unit->id
        ]);
        $role = Role::factory()->create([
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);
        $this->user->roles()->attach($role->id, ['granted_at' => now()]);
    }

    #[Test]
    public function can_search_people_via_api()
    {
        $person = Person::factory()->create([
            'name' => 'Juan Perez',
            'ci' => '12345678'
        ]);
        PersonUnit::create(['person_id' => $person->id, 'unit' => 'felcc']);

        $params = [
            'prompt' => 'juan',
            'fields' => ['id', 'name', 'ci'],
            'search' => ['name', 'ci'],
            'unit' => 'felcc'
        ];

        $response = $this->actingAs($this->user)->getJson('/api/people?' . http_build_query($params));

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['id', 'name', 'ci']
            ]);
    }

    #[Test]
    public function can_get_person_by_ci_via_api()
    {
        $person = Person::factory()->create([
            'name' => 'Maria Lopez',
            'ci' => '87654321'
        ]);
        PersonUnit::create(['person_id' => $person->id, 'unit' => 'felcc']);

        $response = $this->actingAs($this->user)->getJson('/api/people/87654321');

        $response->assertStatus(200)
            ->assertJson([
                'ci' => '87654321',
                'name' => 'Maria Lopez'
            ]);
    }

    #[Test]
    public function returns_empty_when_person_not_found_by_ci()
    {
        $response = $this->actingAs($this->user)->getJson('/api/people/99999999');

        $response->assertStatus(200)
            ->assertJson([]);
    }

    #[Test]
    public function guests_cannot_access_people_api()
    {
        $response = $this->getJson('/api/people');

        $response->assertStatus(401);
    }
}
