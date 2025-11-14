<?php

namespace Tests\Unit\Models;

use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Unit;
use App\Models\Report;
use App\Models\TemporaryPermission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);
        Unit::factory()->create(['name' => 'felcc']);
        Unit::factory()->create(['name' => 'felcv']);
    }

    #[Test]
    public function it_validates_user_data_correctly()
    {
        $data = [
            'name' => 'Juan Pérez',
            'email' => 'juan@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Sargento',
            'role' => 'Administrador',
            'unit' => 'central',
        ];

        $unit = Unit::where('name', 'central')->first();
        Role::factory()->create(['name' => 'Administrador', 'unit_id' => $unit->id]);

        $validated = User::validate($data);

        $this->assertEquals($data['name'], $validated['name']);
        $this->assertEquals($data['email'], $validated['email']);
        $this->assertEquals($data['ci'], $validated['ci']);
    }

    #[Test]
    public function it_validates_ci_format_correctly()
    {
        $unit = Unit::where('name', 'central')->first();
        $role = Role::factory()->create(['name' => 'admin', 'unit_id' => $unit->id]);

        $validData = [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'phone' => '78945612',
            'ci' => '12345678-LP',
            'rank' => 'Cabo',
            'role' => 'admin',
            'unit' => 'central',
        ];

        $validated = User::validate($validData);
        $this->assertEquals('12345678-LP', $validated['ci']);

        $invalidData = array_merge($validData, ['ci' => 'invalid-ci']);

        $this->expectException(ValidationException::class);
        User::validate($invalidData);
    }

    #[Test]
    public function it_prevents_duplicate_permissions()
    {
        $unit = Unit::where('name', 'central')->first();
        $role = Role::factory()->create(['name' => 'admin', 'unit_id' => $unit->id]);
        $permission = Permission::factory()->create(['name' => 'users.view', 'unit_id' => $unit->id]);

        $role->permissions()->attach($permission->id);

        $data = [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'phone' => '78945612',
            'ci' => '12345678',
            'rank' => 'Cabo',
            'role' => 'admin',
            'unit' => 'central',
            'permissions' => [
                ['unit' => 'central', 'module' => 'users', 'action' => 'view']
            ]
        ];

        $this->expectException(ValidationException::class);
        User::validate($data);
    }


    #[Test]
    public function it_can_assign_role()
    {
        $unit = Unit::where('name', 'felcc')->first();
        $role = Role::factory()->create(['name' => 'Operador', 'unit_id' => $unit->id]);
        $user = User::factory()->create();

        Auth::shouldReceive('check')->andReturn(false);

        $user->assignRole('Operador', 'felcc');

        $this->assertTrue($user->roles->contains('id', $role->id));
    }

    #[Test]
    public function it_can_assign_permission()
    {
        $unit = Unit::where('name', 'felcv')->first();
        $permission = Permission::factory()->create(['name' => 'reports.view', 'unit_id' => $unit->id]);
        $user = User::factory()->create();

        Auth::shouldReceive('check')->andReturn(false);

        $user->assignPermission('reports.view', 'felcv');

        $this->assertTrue($user->permissions->contains('id', $permission->id));
    }

    #[Test]
    public function it_checks_if_has_permission()
    {
        $unit = Unit::where('name', 'central')->first();
        $permission = Permission::factory()->create(['name' => 'people.view', 'unit_id' => $unit->id]);
        $user = User::factory()->create();
        $user->permissions()->attach($permission->id);

        $this->assertTrue($user->hasPermissionTo('people.view', 'central'));
        $this->assertFalse($user->hasPermissionTo('people.create', 'central'));
    }

    #[Test]
    public function it_can_assign_temporary_permission()
    {
        $unit = Unit::where('name', 'felcc')->first();
        Permission::factory()->create(['name' => 'reports.update', 'unit_id' => $unit->id]);
        $user = User::factory()->create();

        $expiresAt = now()->addHours(24)->toDateTimeString();

        $user->assignTemporaryPermission('reports.update', 'felcc', $expiresAt);

        $this->assertCount(1, $user->temporaryPermissions);
    }

    #[Test]
    public function it_checks_temporary_permissions()
    {
        $unit = Unit::where('name', 'felcv')->first();
        $permission = Permission::factory()->create(['name' => 'statistics.view', 'unit_id' => $unit->id]);
        $user = User::factory()->create();

        $expiresAt = now()->addHours(24);

        $tempPermission = new TemporaryPermission([
            'permission_id' => $permission->id,
            'expires_at' => $expiresAt
        ]);
        $tempPermission->permission()->associate($permission);
        $user->temporaryPermissions()->save($tempPermission);

        $this->assertTrue($user->hasTemporaryPermissionTo('statistics.view', 'felcv'));
    }

    #[Test]
    public function it_checks_if_can_do_action_with_permission()
    {
        $unit = Unit::where('name', 'felcc')->first();
        $permission = Permission::factory()->create(['name' => 'users.create', 'unit_id' => $unit->id]);
        $user = User::factory()->create();
        $user->permissions()->attach($permission->id);

        $this->assertTrue($user->canDo('users.create', 'felcc'));
    }

    #[Test]
    public function it_checks_central_unit_has_access_to_all_units()
    {
        $central = Unit::where('name', 'central')->first();
        $permission = Permission::factory()->create(['name' => 'reports.delete', 'unit_id' => $central->id]);
        $user = User::factory()->create();
        $user->permissions()->attach($permission->id);

        $this->assertTrue($user->canDo('reports.delete', 'felcc'));
        $this->assertTrue($user->canDo('reports.delete', 'felcv'));
    }

    #[Test]
    public function it_can_access_resource()
    {
        $unit = Unit::where('name', 'felcc')->first();
        $permission = Permission::factory()->create(['name' => 'reports.view', 'unit_id' => $unit->id]);
        $user = User::factory()->create();
        $user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcc']);

        $this->assertTrue($user->canAccessResource('reports.view', $report));
    }

    #[Test]
    public function it_can_access_resource_with_temporary_specific_permission()
    {
        $unit = Unit::where('name', 'felcv')->first();
        $permission = Permission::factory()->create(['name' => 'reports.view', 'unit_id' => $unit->id]);
        $user = User::factory()->create();
        $report1 = Report::factory()->create(['report_unit' => 'felcv', 'id' => 1001]);
        $report2 = Report::factory()->create(['report_unit' => 'felcv', 'id' => 1002]);

        $expiresAt = now()->addHours(12);

        $tempPermission = new TemporaryPermission([
            'permission_id' => $permission->id,
            'expires_at' => $expiresAt
        ]);

        $tempPermission->permission()->associate($permission);
        $tempPermission->target()->associate($report1);
        $user->temporaryPermissions()->save($tempPermission);


        $this->assertTrue($user->canAccessResource('reports.view', $report1));
        $this->assertFalse($user->canAccessResource('reports.view', $report2));
    }

    #[Test]
    public function it_validates_password_requirements()
    {
        $data = [
            'password' => 'SecurePass123!',
            'password_confirmation' => 'SecurePass123!'
        ];

        $validated = User::validatePassword($data);

        $this->assertEquals('SecurePass123!', $validated['password']);
    }

    #[Test]
    public function it_rejects_weak_passwords()
    {
        $data = [
            'password' => '12345678',
            'password_confirmation' => '12345678'
        ];

        $this->expectException(ValidationException::class);
        User::validatePassword($data);
    }

    #[Test]
    public function it_gets_all_permissions_including_role_permissions()
    {
        $unit = Unit::where('name', 'felcc')->first();
        $role = Role::factory()->create(['name' => 'analista', 'unit_id' => $unit->id]);
        $permission1 = Permission::factory()->create(['name' => 'people.view', 'unit_id' => $unit->id]);
        $permission2 = Permission::factory()->create(['name' => 'reports.view', 'unit_id' => $unit->id]);

        $role->permissions()->attach($permission1->id);

        $user = User::factory()->create();
        $user->roles()->attach($role->id);
        $user->permissions()->attach($permission2->id);

        $allPermissions = $user->allPermissions();

        $this->assertCount(2, $allPermissions);
        $this->assertTrue($allPermissions->contains('id', $permission1->id));
        $this->assertTrue($allPermissions->contains('id', $permission2->id));
    }

    #[Test]
    public function it_gets_units_where_user_has_permission()
    {
        $unit1 = Unit::where('name', 'felcc')->first();
        $unit2 = Unit::where('name', 'felcv')->first();

        $permission1 = Permission::factory()->create(['name' => 'statistics.view', 'unit_id' => $unit1->id]);
        $permission2 = Permission::factory()->create(['name' => 'statistics.view', 'unit_id' => $unit2->id]);

        $user = User::factory()->create();
        $user->permissions()->attach([$permission1->id, $permission2->id]);

        $units = $user->hasPermissionToIn('statistics.view');

        $this->assertContains('felcc', $units);
        $this->assertContains('felcv', $units);
    }
}
