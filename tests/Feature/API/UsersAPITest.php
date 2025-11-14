<?php

namespace Tests\Feature\API;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UsersAPITest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'central']);
        $this->admin = User::factory()->create();

        $permission = Permission::create([
            'name' => 'users.view',
            'unit_id' => $this->unit->id
        ]);
        $role = Role::factory()->create([
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);
        $this->admin->roles()->attach($role->id, ['granted_at' => now()]);
    }

    #[Test]
    public function can_search_users_via_api()
    {
        $user = User::factory()->create([
            'name' => 'Carlos Mendez',
            'email' => 'carlos@example.com'
        ]);
        $role = Role::factory()->create([
            'unit_id' => $this->unit->id
        ]);
        $user->roles()->attach($role->id, ['granted_at' => now()]);

        $params = [
            'prompt' => 'carlos',
            'fields' => ['users.id', 'users.name', 'email'],
            'search' => ['users.name', 'email'],
            'unit' => 'central'
        ];

        $response = $this->actingAs($this->admin)->getJson('/api/users?' . http_build_query($params));

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['id', 'name', 'email']
            ]);
    }

    #[Test]
    public function guests_cannot_access_users_api()
    {
        $response = $this->getJson('/api/users');

        $response->assertStatus(401);
    }
}
