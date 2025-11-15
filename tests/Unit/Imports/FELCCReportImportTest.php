<?php

namespace Tests\Unit\Imports;

use App\Imports\FELCC\FELCCReportImport;
use App\Models\FELCCComplement;
use App\Models\FELCCProperty;
use App\Models\Person;
use App\Models\Report;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class FELCCReportImportTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        Unit::factory()->create(['name' => 'central']);
        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();
    }

    #[Test]
    public function it_can_import_a_valid_felcc_report()
    {
        $filePath = base_path('tests/Fixtures/felcc_valid_report.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');


        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $this->assertDatabaseCount('reports', 1);

        $report = Report::first();
        $this->assertEquals('001', $report->report_code);

        $errors = $import->getErrors();
        $this->assertEmpty($errors, json_encode($errors));
    }

    #[Test]
    public function it_imports_report_with_victim_and_syndicated()
    {
        $filePath = base_path('tests/Fixtures/felcc_with_people.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        Excel::import(new FELCCReportImport(), $filePath);

        $this->assertDatabaseCount('reports', 1);
        $this->assertDatabaseCount('people', 2);

        $complement = FELCCComplement::first();

        $people = $complement->people;
        $this->assertEquals(2, $people->count());

        $victim = Person::where('ci', '12345678')->first();
        $this->assertNotNull($victim);

        $syndicated = Person::where('ci', '87654321')->first();
        $this->assertNotNull($syndicated);
    }

    #[Test]
    public function it_imports_report_with_properties()
    {
        $filePath = base_path('tests/Fixtures/felcc_with_properties.xlsx');

        Excel::import(new FELCCReportImport(), $filePath);

        $this->assertDatabaseCount('felcc_properties', 4);

        $properties = FELCCProperty::all();
        $this->assertNotNull($properties->firstWhere('type', 'INMUEBLES'));
        $this->assertNotNull($properties->firstWhere('type', 'VEHÍCULOS'));
        $this->assertNotNull($properties->firstWhere('type', 'DIVISAS'));
        $this->assertNotNull($properties->firstWhere('type', 'OTROS'));
    }
    #[Test]
    public function it_handles_validation_errors()
    {
        $filePath = base_path('tests/Fixtures/felcc_invalid_coordinates.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
    }

    #[Test]
    public function it_rejects_duplicate_report_codes()
    {
        Report::factory()->create([
            'report_code' => '001',
            'report_unit' => $this->unit->id
        ]);

        $filePath = base_path('tests/Fixtures/felcc_duplicate_code.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('ya fue registrado', $errors[0]['message']);
    }

    #[Test]
    public function it_validates_coordinates_format()
    {
        $filePath = base_path('tests/Fixtures/felcc_invalid_coordinates.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('coordenadas', strtolower($errors[0]['message']));
    }

    #[Test]
    public function it_validates_ci_format()
    {
        $filePath = base_path('tests/Fixtures/felcc_invalid_ci.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('ci', strtolower($errors[0]['message']));
    }

    #[Test]
    public function it_validates_age_range()
    {
        $filePath = base_path('tests/Fixtures/felcc_invalid_age.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $errors = $import->getErrors();
        $this->assertNotEmpty($errors);
        $this->assertStringContainsString('edad', strtolower($errors[0]['message']));
    }

    #[Test]
    public function it_logs_imported_reports()
    {
        $filePath = base_path('tests/Fixtures/felcc_with_people.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();
        Excel::import($import, $filePath);

        $logs = $import->getLogs();
        $this->assertNotEmpty($logs);
        $this->assertGreaterThan(0, count($logs));
    }

    #[Test]
    public function it_imports_multiple_rows()
    {
        $filePath = base_path('tests/Fixtures/felcc_large_file.xlsx');

        if (!file_exists($filePath)) $this->markTestSkipped('Test file not found. Run php artisan test:generate-excel-felcc');

        $import = new FELCCReportImport();

        Excel::import($import, $filePath);
        $this->assertDatabaseCount('reports', 10);
    }
}
