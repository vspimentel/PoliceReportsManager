<?php

namespace Tests\Unit\Policies;

use App\Models\Report;
use App\Models\User;
use App\Models\Unit;
use App\Models\Permission;
use App\Policies\ReportPolicy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportPolicyTest extends TestCase
{
    use RefreshDatabase;

    protected ReportPolicy $policy;
    protected User $user;
    protected Unit $unit;
    protected Unit $centralUnit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->policy = new ReportPolicy();
        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->centralUnit = Unit::factory()->create(['name' => 'central']);
        $this->user = User::factory()->create();
    }

    #[Test]
    public function it_allows_view_any_when_user_has_permission()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.view',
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
    public function it_allows_view_specific_report_with_permission_and_access()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcc']);

        $result = $this->policy->view($this->user, $report);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_view_specific_report_without_permission()
    {
        $report = Report::factory()->create();

        $result = $this->policy->view($this->user, $report);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_denies_view_report_from_different_unit()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        Unit::factory()->create(['name' => 'felcv']);
        $report = Report::factory()->create(['report_unit' => 'felcv']);

        $result = $this->policy->view($this->user, $report);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_create_when_user_has_permission_for_unit()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $result = $this->policy->create($this->user, 'felcc');

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_create_when_user_lacks_permission()
    {
        $result = $this->policy->create($this->user, 'felcc');

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_update_with_permission_and_access()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.update',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcc']);

        $result = $this->policy->update($this->user, $report);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_update_without_permission()
    {
        $report = Report::factory()->create();

        $result = $this->policy->update($this->user, $report);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_delete_with_permission_and_access()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.delete',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcc']);

        $result = $this->policy->delete($this->user, $report);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_denies_delete_without_permission()
    {
        $report = Report::factory()->create();

        $result = $this->policy->delete($this->user, $report);

        $this->assertFalse($result);
    }

    #[Test]
    public function it_allows_central_unit_to_access_all_reports()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.view',
            'unit_id' => $this->centralUnit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcv']);

        $result = $this->policy->view($this->user, $report);

        $this->assertTrue($result);
    }

    #[Test]
    public function it_allows_central_unit_to_delete_any_report()
    {
        $permission = Permission::factory()->create([
            'name' => 'reports.delete',
            'unit_id' => $this->centralUnit->id
        ]);
        $this->user->permissions()->attach($permission->id);

        $report = Report::factory()->create(['report_unit' => 'felcv']);

        $result = $this->policy->delete($this->user, $report);

        $this->assertTrue($result);
    }
}
