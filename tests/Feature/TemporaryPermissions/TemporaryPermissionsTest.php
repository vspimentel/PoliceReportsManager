<?php

namespace Tests\Feature\TemporaryPermissions;

use App\Models\Permission;
use App\Models\Role;
use App\Models\TemporaryPermission;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TemporaryPermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $user;
    protected Unit $unit;
    protected Permission $permission;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->admin = User::factory()->create();
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'users.update',
            'unit_id' => $this->unit->id
        ]);
        $this->admin->permissions()->attach($permission->id);

        $role = Role::factory()->create([
            'name' => 'Operador',
            'unit_id' => $this->unit->id
        ]);
        $this->user->roles()->attach($role->id);

        $this->permission = Permission::create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
    }

    #[Test]
    public function authorized_users_can_assign_temporary_permission()
    {
        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'all'
        ];

        $response = $this->actingAs($this->admin)->post(
            route('permissions.store', $this->user),
            $data
        );

        $response->assertRedirect();
        $this->assertDatabaseHas('temporary_permissions', [
            'model_id' => $this->user->id,
            'model_type' => User::class
        ]);
    }

    #[Test]
    public function authorized_users_can_remove_temporary_permission()
    {
        $tempPermission = TemporaryPermission::factory()->create([
            'model_id' => $this->user->id,
            'model_type' => User::class,
            'permission_id' => $this->permission->id
        ]);

        $response = $this->actingAs($this->admin)->delete(
            route('permissions.destroy', $this->user),
            ['id' => $tempPermission->id]
        );

        $response->assertRedirect();
        $this->assertDatabaseMissing('temporary_permissions', [
            'id' => $tempPermission->id
        ]);
    }

    #[Test]
    public function unauthorized_users_cannot_assign_temporary_permissions()
    {
        /** @var User */
        $unauthorizedUser = User::factory()->create();

        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'all'
        ];

        $response = $this->actingAs($unauthorizedUser)->post(
            route('permissions.store', $this->user),
            $data
        );

        $response->assertStatus(403);
    }

    #[Test]
    public function temporary_permission_assignment_validates_required_fields()
    {
        $response = $this->actingAs($this->admin)->post(
            route('permissions.store', $this->user),
            []
        );

        $response->assertSessionHasErrors();
    }
}
