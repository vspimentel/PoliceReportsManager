<?php

namespace Tests\Unit\Models;

use App\Models\TemporaryPermission;
use App\Models\Permission;
use App\Models\Unit;
use App\Models\User;
use App\Models\Report;
use App\Models\Person;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TemporaryPermissionTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_validates_temporary_permission_data_correctly()
    {
        Unit::factory()->create(['name' => 'felcc']);

        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'all',
        ];

        $validated = TemporaryPermission::validate($data);

        $this->assertEquals('felcc', $validated['unit']);
        $this->assertEquals('reports', $validated['module']);
        $this->assertEquals('view', $validated['action']);
    }

    #[Test]
    public function it_validates_module_enum_values()
    {
        Unit::factory()->create(['name' => 'felcc']);

        $validModules = ['reports', 'people', 'statistics', 'users'];

        foreach ($validModules as $module) {
            $data = [
                'unit' => 'felcc',
                'module' => $module,
                'action' => 'view',
                'time' => '24h',
                'scope' => 'all',
            ];

            $validated = TemporaryPermission::validate($data);
            $this->assertEquals($module, $validated['module']);
        }
    }

    #[Test]
    public function it_validates_action_enum_values()
    {
        $unit = Unit::factory()->create(['name' => 'felcc']);

        $validActions = ['view', 'create', 'update', 'delete'];

        foreach ($validActions as $action) {
            $data = [
                'unit' => 'felcc',
                'module' => 'reports',
                'action' => $action,
                'time' => '24h',
                'scope' => 'all',
            ];

            $validated = TemporaryPermission::validate($data);
            $this->assertEquals($action, $validated['action']);
        }
    }

    #[Test]
    public function it_validates_scope_enum_values()
    {
        Unit::factory()->create(['name' => 'felcc']);

        $validScopes = ['all', 'specific'];

        foreach ($validScopes as $scope) {
            $data = [
                'unit' => 'felcc',
                'module' => 'reports',
                'action' => 'view',
                'time' => '24h',
                'scope' => $scope,
                'target' => $scope === 'specific' ? 1 : null,
            ];

            if ($scope === 'specific') Report::factory()->create(['id' => 1]);

            $validated = TemporaryPermission::validate($data);
            $this->assertEquals($scope, $validated['scope']);
        }
    }

    #[Test]
    public function it_requires_target_when_scope_is_specific()
    {
        Unit::factory()->create(['name' => 'felcc']);

        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'specific',
            // Missing target
        ];

        $this->expectException(ValidationException::class);
        TemporaryPermission::validate($data);
    }

    #[Test]
    public function it_validates_target_exists_for_reports_module()
    {
        Unit::factory()->create(['name' => 'felcc']);
        $report = Report::factory()->create();

        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'specific',
            'target' => $report->id,
        ];

        $validated = TemporaryPermission::validate($data);
        $this->assertEquals($report->id, $validated['target']);
    }

    #[Test]
    public function it_validates_target_exists_for_people_module()
    {
        Unit::factory()->create(['name' => 'felcc']);
        $person = Person::factory()->create();

        $data = [
            'unit' => 'felcc',
            'module' => 'people',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'specific',
            'target' => $person->id,
        ];

        $validated = TemporaryPermission::validate($data);
        $this->assertEquals($person->id, $validated['target']);
    }

    #[Test]
    public function it_validates_target_exists_for_users_module()
    {
        Unit::factory()->create(['name' => 'felcc']);
        $user = User::factory()->create();

        $data = [
            'unit' => 'felcc',
            'module' => 'users',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'specific',
            'target' => $user->id,
        ];

        $validated = TemporaryPermission::validate($data);
        $this->assertEquals($user->id, $validated['target']);
    }

    #[Test]
    public function it_fails_validation_for_non_existent_target()
    {
        Unit::factory()->create(['name' => 'felcc']);

        $data = [
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24h',
            'scope' => 'specific',
            'target' => 99999,
        ];

        $this->expectException(ValidationException::class);
        TemporaryPermission::validate($data);
    }

    #[Test]
    public function it_belongs_to_permission()
    {
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $tempPermission = TemporaryPermission::factory()->create([
            'permission_id' => $permission->id
        ]);

        $this->assertInstanceOf(Permission::class, $tempPermission->permission);
        $this->assertEquals($permission->id, $tempPermission->permission->id);
    }

    #[Test]
    public function it_has_morph_model_relationship()
    {
        $user = User::factory()->create();
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $tempPermission = new TemporaryPermission([
            'permission_id' => $permission->id,
            'expires_at' => now()->addDays(1)
        ]);

        $user->temporaryPermissions()->save($tempPermission);

        $this->assertInstanceOf(User::class, $tempPermission->fresh()->model);
    }

    #[Test]
    public function it_has_morph_target_relationship()
    {
        $user = User::factory()->create();
        $report = Report::factory()->create();
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $tempPermission = new TemporaryPermission([
            'permission_id' => $permission->id,
            'expires_at' => now()->addDays(1)
        ]);
        $tempPermission->permission()->associate($permission);
        $tempPermission->target()->associate($report);

        $user->temporaryPermissions()->save($tempPermission);

        $this->assertInstanceOf(Report::class, $tempPermission->fresh()->target);
        $this->assertEquals($report->id, $tempPermission->fresh()->target->id);
    }

    #[Test]
    public function it_does_not_have_timestamps()
    {
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $tempPermission = TemporaryPermission::factory()->create([
            'permission_id' => $permission->id
        ]);

        $this->assertFalse($tempPermission->usesTimestamps());
    }
}
