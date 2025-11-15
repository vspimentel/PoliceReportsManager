<?php

namespace Tests\Unit\Imports;

use App\Imports\FELCV\FELCVReportImport;
use App\Models\FELCVComplement;
use App\Models\Person;
use App\Models\Permission;
use App\Models\Report;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class FELCVReportImportTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);
        $this->unit = Unit::factory()->create(['name' => 'felcv']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'imports.create',
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);
    }

    #[Test]
    public function it_can_import_a_valid_felcv_report()
    {
        $filePath = base_path('tests/Fixtures/felcv_valid_report.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $this->assertDatabaseCount('reports', 1);

        $report = Report::first();
        $this->assertEquals('001', $report->report_code);
        $this->assertNotEmpty($report->report_type);
        $this->assertContains($report->report_type, ['QUERELLA', 'ACCIÓN DIRECTA', 'DENUNCIA VERBAL O ESCRITA']);

        $errors = $import->getErrors();
        $this->assertEmpty($errors, 'No debe haber errores: ' . json_encode($errors));
    }

    #[Test]
    public function it_imports_report_with_victim_and_syndicated()
    {
        $filePath = base_path('tests/Fixtures/felcv_with_people.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        Excel::import(new FELCVReportImport(), $filePath);

        $this->assertDatabaseCount('reports', 1);
        $this->assertDatabaseCount('people', 2);

        $complement = FELCVComplement::first();

        $people = $complement->people;
        $this->assertEquals(2, $people->count());

        $victim = Person::where('ci', '11223344')->first();
        $this->assertNotNull($victim);

        $syndicated = Person::where('ci', '55667788')->first();
        $this->assertNotNull($syndicated);
    }

    #[Test]
    public function it_handles_validation_errors()
    {
        $filePath = base_path('tests/Fixtures/felcv_invalid_coordinates.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertArrayHasKey('row', $errors[0]);
        $this->assertArrayHasKey('message', $errors[0]);
    }

    #[Test]
    public function it_rejects_duplicate_report_codes()
    {
        Report::factory()->create([
            'report_code' => '001',
            'report_unit' => 'felcv'
        ]);

        $filePath = base_path('tests/Fixtures/felcv_duplicate_code.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('ya fue registrado', $errors[0]['message']);
    }

    #[Test]
    public function it_validates_coordinates_format()
    {
        $filePath = base_path('tests/Fixtures/felcv_invalid_coordinates.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('coordenadas', strtolower($errors[0]['message']));
    }

    #[Test]
    public function it_validates_ci_format()
    {
        $filePath = base_path('tests/Fixtures/felcv_invalid_ci.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
    }

    #[Test]
    public function it_validates_age_range()
    {
        $filePath = base_path('tests/Fixtures/felcv_invalid_age.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('edad', strtolower($errors[0]['message']));
    }

    #[Test]
    public function it_logs_imported_reports()
    {
        $filePath = base_path('tests/Fixtures/felcv_with_people.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();
        Excel::import($import, $filePath);

        $logs = $import->getLogs();
        $this->assertNotEmpty($logs);
        $this->assertGreaterThan(0, count($logs));
    }

    #[Test]
    public function it_imports_multiple_rows()
    {
        $filePath = base_path('tests/Fixtures/felcv_large_file.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcv');

        $import = new FELCVReportImport();

        Excel::import($import, $filePath);
        $this->assertDatabaseCount('reports', 10);
    }
}
