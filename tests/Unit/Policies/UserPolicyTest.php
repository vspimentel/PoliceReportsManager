<?php

namespace Tests\Unit\Policies;

use App\Models\User;
use App\Models\Unit;
use App\Models\Role;
use App\Models\Permission;
use App\Policies\UserPolicy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UserPolicyTest extends TestCase
{
    use RefreshDatabase;

    protected UserPolicy $policy;
    protected User $user;
    protected Unit $unit;
    protected Unit $centralUnit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->policy = new UserPolicy();
        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->centralUnit = Unit::factory()->create(['name' => 'central']);
        $this->user = User::factory()->create();
    }

    #[Test]
    public function it_allows_view_any_when_user_has_permission()
    {
        $permission = Permission::factory()->create([
            'name' => 'users.view',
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
    public function it_allows_view_specific_user_with_permission_and_access()
    {
        $permission = Permission::factory()->create([
            'name' => 'users.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $role = Role::factory()->create(['unit_id' => $this->unit->id]);
        $targetUser = User::factory()->create();
        $targetUser->roles()->attach($role->id);

        $result = $this->policy->view($this->user, $targetUser);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_view_specific_user_without_permission()
    {
        $targetUser = User::factory()->create();

        $result = $this->policy->view($this->user, $targetUser);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_create_when_user_has_permission()
    {
        $permission = Permission::factory()->create([
            'name' => 'users.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $result = $this->policy->create($this->user);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_create_when_user_lacks_permission()
    {
        $result = $this->policy->create($this->user);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_update_with_permission_and_access()
    {
        $permission = Permission::factory()->create([
            'name' => 'users.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $role = Role::factory()->create(['unit_id' => $this->unit->id]);
        $targetUser = User::factory()->create();
        $targetUser->roles()->attach($role->id);

        $result = $this->policy->update($this->user, $targetUser);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_update_without_permission()
    {
        $targetUser = User::factory()->create();

        $result = $this->policy->update($this->user, $targetUser);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_central_unit_to_access_all_users()
    {
        $permission = Permission::factory()->create([
            'name' => 'users.view',
            'unit_id' => $this->centralUnit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $otherUnit = Unit::factory()->create(['name' => 'felcv']);
        $role = Role::factory()->create(['unit_id' => $otherUnit->id]);
        $targetUser = User::factory()->create();
        $targetUser->roles()->attach($role->id);

        $result = $this->policy->view($this->user, $targetUser);

        $this->assertTrue($result);
    }
}
