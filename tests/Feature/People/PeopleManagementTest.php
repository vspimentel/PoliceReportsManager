<?php

namespace Tests\Feature\People;

use App\Models\FELCCComplement;
use App\Models\Permission;
use App\Models\Person;
use App\Models\PersonUnit;
use App\Models\Report;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Illuminate\Http\UploadedFile;


class PeopleManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;
    protected Report $report;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $this->report = Report::factory()->create(['report_unit' => $this->unit->id]);
        $this->report->complement()->associate(FELCCComplement::factory()->create());
        $this->report->save();
    }

    #[Test]
    public function authenticated_users_can_view_people_index()
    {
        $response = $this->actingAs($this->user)->get(route('people.index'));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_filter_people_list()
    {
        $person1 = Person::factory()->create(['name' => 'Alice', 'sex' => 'MUJER']);
        $person2 = Person::factory()->create(['name' => 'Bob', 'sex' => 'HOMBRE']);
        PersonUnit::create(['person_id' => $person1->id, 'unit' => $this->unit->name]);
        PersonUnit::create(['person_id' => $person2->id, 'unit' => $this->unit->name]);

        $response = $this->actingAs($this->user)->get(route('people.index', [
            'prompt' => 'Bob',
            'sex' => 'HOMBRE'
        ]));

        $response->assertStatus(200);
        $response->assertDontSee('Alice');
        $response->assertSee('Bob');
    }

    #[Test]
    public function guests_cannot_view_people_index()
    {
        $response = $this->get(route('people.index'));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function authorized_users_can_view_person_details()
    {
        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $this->report->complement->people()->attach($person->id, ['role' => 'SINDICADO']);

        $response = $this->actingAs($this->user)->get(route('people.show', $person->id));

        $response->assertStatus(200);
    }

    #[Test]
    public function authorized_users_can_update_person()
    {
        $permission = Permission::create([
            'name' => 'people.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $person = Person::factory()->create([
            'name' => 'Juan Perez',
            'ci' => '12345678',
            'photo' => 'person.jpg'
        ]);

        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $file = UploadedFile::fake()->image('new.jpg');

        $data = [
            'id' => $person->id,
            'ci' => '12345678',
            'name' => 'Juan Carlos Perez',
            'sex' => 'HOMBRE',
            'photo' => [
                'type' => 'new',
                'file' => $file
            ],
            'birthday' => '1990-01-01',
            'nationality' => 'BOLIVIANA',
            'civil_status' => 'SOLTERO',
            'education' => 'UNIVERSITARIO',
            'occupation' => 'INGENIERO',
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false
        ];

        $response = $this->actingAs($this->user)->put(route('people.update', $person), $data);

        $response->assertRedirect();
        $this->assertDatabaseHas('people', [
            'id' => $person->id,
            'name' => 'Juan Carlos Perez'
        ]);
    }

    #[Test]
    public function person_update_validates_required_fields()
    {
        $updatePermission = Permission::create([
            'name' => 'people.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($updatePermission->id);

        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $response = $this->actingAs($this->user)->put(route('people.update', $person), []);

        $response->assertSessionHasErrors();
    }

    #[Test]
    public function person_ci_must_be_unique()
    {
        $updatePermission = Permission::create([
            'name' => 'people.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($updatePermission->id);

        Person::factory()->create(['ci' => '99999999']);
        $person = Person::factory()->create(['ci' => '88888888']);
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $data = [
            'id' => $person->id,
            'ci' => '99999999',
            'name' => 'Test Name',
            'sex' => 'HOMBRE',
            'birthday' => '1990-01-01',
            'nationality' => 'BOLIVIANA',
            'civil_status' => 'SOLTERO(A)',
            'education' => 'UNIVERSITARIO',
            'occupation' => 'INGENIERO',
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false
        ];

        $response = $this->actingAs($this->user)->put(route('people.update', $person), $data);

        $response->assertSessionHasErrors(['ci']);
    }

    #[Test]
    public function unauthorized_users_cannot_update_person()
    {
        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $data = [
            'id' => $person->id,
            'ci' => $person->ci,
            'name' => 'New Name',
            'sex' => 'HOMBRE',
            'birthday' => '1990-01-01',
            'nationality' => 'BOLIVIANA',
            'civil_status' => 'SOLTERO',
            'education' => 'UNIVERSITARIO',
            'occupation' => 'INGENIERO',
            'is_disabled' => false,
            'is_anonymous' => false,
            'is_military' => false
        ];

        $response = $this->actingAs($this->user)->put(route('people.update', $person), $data);

        $response->assertStatus(403);
    }
}
