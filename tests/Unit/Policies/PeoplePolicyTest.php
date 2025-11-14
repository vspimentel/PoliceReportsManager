<?php

namespace Tests\Unit\Policies;

use App\Models\Person;
use App\Models\PersonUnit;
use App\Models\User;
use App\Models\Unit;
use App\Models\Permission;
use App\Policies\PeoplePolicy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PeoplePolicyTest extends TestCase
{
    use RefreshDatabase;

    protected PeoplePolicy $policy;
    protected User $user;
    protected Unit $unit;
    protected Unit $centralUnit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->policy = new PeoplePolicy();
        $this->centralUnit = Unit::factory()->create(['name' => 'central']);
        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();
    }

    #[Test]
    public function it_allows_view_any_when_user_has_permission()
    {
        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $result = $this->policy->viewAny($this->user);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_view_any_when_user_lacks_permission()
    {
        $result = $this->policy->viewAny($this->user);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_view_specific_person_with_permission_and_access()
    {
        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $result = $this->policy->view($this->user, $person);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_view_specific_person_without_permission()
    {
        $person = Person::factory()->create();

        $result = $this->policy->view($this->user, $person);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_denies_view_person_from_different_unit()
    {
        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $otherUnit = Unit::factory()->create(['name' => 'felcv']);
        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $otherUnit->name]);

        $result = $this->policy->view($this->user, $person);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_update_with_permission_and_access()
    {
        $permission = Permission::create([
            'name' => 'people.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $this->unit->name]);

        $result = $this->policy->update($this->user, $person);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_update_without_permission()
    {
        $person = Person::factory()->create();

        $result = $this->policy->update($this->user, $person);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_central_unit_to_access_all_people()
    {
        $permission = Permission::create([
            'name' => 'people.view',
            'unit_id' => $this->centralUnit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $otherUnit = Unit::factory()->create(['name' => 'felcv']);
        $person = Person::factory()->create();
        PersonUnit::create(['person_id' => $person->id, 'unit' => $otherUnit->name]);

        $result = $this->policy->view($this->user, $person);

        $this->assertTrue($result);
    }
}
