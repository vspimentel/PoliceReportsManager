<?php

namespace Tests\Unit\Services;

use App\Http\Services\TemporaryPermissionsService;
use App\Models\User;
use App\Models\Unit;
use App\Models\Permission;
use App\Models\Report;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TemporaryPermissionsServiceTest extends TestCase
{
    use RefreshDatabase;

    protected Unit $unit;
    protected User $user;
    protected Permission $permission;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->permission = Permission::factory()->create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user = User::factory()->create();
    }

    #[Test]
    public function it_assigns_temporary_permission_without_target()
    {
        $data = collect([
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'all'
        ]);

        TemporaryPermissionsService::assignTemporaryPermissions($this->user, $data);

        $this->assertCount(1, $this->user->temporaryPermissions()->get());
    }

    #[Test]
    public function it_assigns_temporary_permission_with_target()
    {
        $report = Report::factory()->create();

        $data = collect([
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'specific',
            'target' => $report->id
        ]);

        TemporaryPermissionsService::assignTemporaryPermissions($this->user, $data);

        $tempPerm = $this->user->temporaryPermissions->first();
        $this->assertNotNull($tempPerm);
        $this->assertEquals($report->id, $tempPerm->target_id);
    }

    #[Test]
    public function it_calculates_expiration_in_hours()
    {
        $data = collect([
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'all'
        ]);

        $before = now();
        TemporaryPermissionsService::assignTemporaryPermissions($this->user, $data);

        $tempPerm = $this->user->temporaryPermissions->first();
        $expiresAt = Carbon::parse($tempPerm->expires_at);
        $expected = $before->copy()->addHours(24);

        $this->assertTrue($expiresAt->between(
            $expected->copy()->subMinute(),
            $expected->copy()->addMinute()
        ));
    }

    #[Test]
    public function it_calculates_expiration_in_days()
    {
        $data = collect([
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '7_days',
            'scope' => 'all'
        ]);

        $before = now();
        TemporaryPermissionsService::assignTemporaryPermissions($this->user, $data);

        $tempPerm = $this->user->temporaryPermissions->first();
        $expiresAt = Carbon::parse($tempPerm->expires_at);
        $expected = $before->copy()->addDays(7);

        $this->assertTrue($expiresAt->between(
            $expected->copy()->subMinute(),
            $expected->copy()->addMinute()
        ));
    }

    #[Test]
    public function it_removes_temporary_permission()
    {
        $data = collect([
            'unit' => 'felcc',
            'module' => 'reports',
            'action' => 'view',
            'time' => '24_hours',
            'scope' => 'all'
        ]);

        TemporaryPermissionsService::assignTemporaryPermissions($this->user, $data);
        $tempPermId = $this->user->temporaryPermissions->first()->id;

        TemporaryPermissionsService::removeTemporaryPermission($this->user, $tempPermId);

        $this->assertCount(0, $this->user->fresh()->temporaryPermissions()->get());
    }

    #[Test]
    public function it_assigns_different_permission_types()
    {
        $permissions = [
            ['module' => 'reports', 'action' => 'update'],
            ['module' => 'reports', 'action' => 'create'],
            ['module' => 'people', 'action' => 'update'],
            ['module' => 'users', 'action' => 'delete'],
        ];

        foreach ($permissions as $p) {
            Permission::create([
                'name' => "{$p['module']}.{$p['action']}",
                'unit_id' => $this->unit->id
            ]);
        }

        foreach ($permissions as $perm) {
            $user = User::factory()->create();

            $data = collect([
                'unit' => 'felcc',
                'module' => $perm['module'],
                'action' => $perm['action'],
                'time' => '24_hours',
                'scope' => 'all'
            ]);

            TemporaryPermissionsService::assignTemporaryPermissions($user, $data);

            $this->assertCount(1, $user->temporaryPermissions()->get());
        }
    }
}
