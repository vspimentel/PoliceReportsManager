<?php

namespace Tests\Unit\Services;

use App\Http\Services\ReportService;
use App\Models\Report;
use App\Models\User;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportServiceTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        Auth::shouldReceive('user')->andReturn($this->user);
        Auth::shouldReceive('id')->andReturn($this->user->id);
    }

    #[Test]
    public function it_gets_map_reports()
    {
        Report::factory()->create([
            'lng' => -68.1193,
            'lat' => -16.5000,
        ]);

        $reports = ReportService::getMapReports();

        $this->assertNotEmpty($reports);
    }

    #[Test]
    public function it_soft_deletes_report()
    {
        $report = Report::factory()->create([
            'deleted' => false
        ]);

        ReportService::deleteReport($report);

        $this->assertTrue($report->fresh()->deleted == 1);
    }

    #[Test]
    public function it_returns_null_for_deleted_report()
    {
        $report = Report::factory()->create([
            'deleted' => true
        ]);

        $result = ReportService::getReport($report);

        $this->assertNull($result);
    }

    #[Test]
    public function it_searches_reports_by_prompt()
    {
        Report::factory()->create([
            'department' => 'La Paz',
            'deleted' => false
        ]);

        $request = new Request([
            'prompt' => 'la paz',
            'fields' => ['id', 'report_code', 'department'],
            'search' => ['department'],
            'unit' => 'all'
        ]);

        $results = ReportService::searchReports($request);

        $this->assertEquals('La Paz', $results->first()->department);
    }

    #[Test]
    public function it_filters_reports_by_unit()
    {
        Report::factory()->create([
            'report_unit' => 'felcc',
            'department' => 'La Paz',
            'deleted' => false
        ]);

        Report::factory()->create([
            'report_unit' => 'felcv',
            'department' => 'La Paz',
            'deleted' => false
        ]);

        $request = new Request([
            'prompt' => 'la paz',
            'fields' => ['id', 'report_code'],
            'search' => ['department'],
            'unit' => 'felcc'
        ]);

        $results = ReportService::searchReports($request);

        $this->assertCount(1, $results);
    }
}
