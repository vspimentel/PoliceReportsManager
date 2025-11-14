<?php

namespace Tests\Unit\Models;

use App\Models\Report;
use App\Models\User;
use App\Models\Image;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_validates_report_data_correctly()
    {
        $data = [
            'report_unit' => 'felcc',
            'report_code' => 12345,
            'register_datetime' => '2024-01-15 10:00:00',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $validated = Report::validate($data);

        $this->assertEquals($data['report_unit'], $validated['report_unit']);
        $this->assertEquals($data['report_code'], $validated['report_code']);
        $this->assertEquals($data['department'], $validated['department']);
    }

    #[Test]
    public function it_validates_coordinates_range()
    {
        $data = [
            'report_unit' => 'FELCC',
            'report_code' => 12345,
            'register_datetime' => '2024-01-15 10:00:00',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => 200,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $this->expectException(ValidationException::class);
        Report::validate($data);
    }

    #[Test]
    public function it_validates_latitude_range()
    {
        $data = [
            'report_unit' => 'FELCC',
            'report_code' => 12345,
            'register_datetime' => '2024-01-15 10:00:00',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => -68.1193,
            'lat' => 100, // Invalid
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $this->expectException(ValidationException::class);
        Report::validate($data);
    }

    #[Test]
    public function it_validates_area_enum_values()
    {
        $validData = [
            'report_unit' => 'FELCC',
            'report_code' => 12345,
            'register_datetime' => '2024-01-15 10:00:00',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'RURAL',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $validated = Report::validate($validData);
        $this->assertEquals('RURAL', $validated['area']);

        $invalidData = array_merge($validData, ['area' => 'INVALIDO']);

        $this->expectException(ValidationException::class);
        Report::validate($invalidData);
    }

    #[Test]
    public function it_validates_report_type_enum_values()
    {
        $validTypes = [
            'QUERELLA',
            'ACCIÓN DIRECTA',
            'DENUNCIA VERBAL O ESCRITA'
        ];

        foreach ($validTypes as $type) {
            $data = [
                'report_unit' => 'FELCC',
                'report_code' => rand(10000, 99999),
                'register_datetime' => '2024-01-15 10:00:00',
                'report_datetime' => '2024-01-15 09:00:00',
                'event_datetime' => '2024-01-15 08:00:00',
                'lng' => -68.1193,
                'lat' => -16.5000,
                'department' => 'La Paz',
                'province' => 'Murillo',
                'municipality' => 'La Paz',
                'area' => 'URBANA',
                'report_type' => $type,
                'complement' => ['nature' => 'ROBO'],
            ];

            $validated = Report::validate($data);
            $this->assertEquals($type, $validated['report_type']);
        }
    }

    #[Test]
    public function it_normalizes_report_code_correctly()
    {
        $this->assertEquals('12345', Report::normalizeReportCode('-12345'));
        $this->assertEquals('12345', Report::normalizeReportCode('-12345.'));
        $this->assertEquals('12345', Report::normalizeReportCode('12345.'));
        $this->assertEquals('12345', Report::normalizeReportCode('  12345  '));
        $this->assertEquals('12345', Report::normalizeReportCode('ABC-12345'));
    }

    #[Test]
    public function it_normalizes_report_type_correctly()
    {
        $this->assertEquals('QUERELLA', Report::normalizeReportType('QUERELLA'));
        $this->assertEquals('QUERELLA', Report::normalizeReportType('querella'));

        $this->assertEquals('ACCIÓN DIRECTA', Report::normalizeReportType('ACCIÓN DIRECTA'));
        $this->assertEquals('ACCIÓN DIRECTA', Report::normalizeReportType('directa'));

        $this->assertEquals('DENUNCIA VERBAL O ESCRITA', Report::normalizeReportType('DENUNCIA'));
        $this->assertEquals('DENUNCIA VERBAL O ESCRITA', Report::normalizeReportType('denuncia verbal'));

        $this->assertEquals('QUERELLA', Report::normalizeReportType(null));
        $this->assertEquals('QUERELLA', Report::normalizeReportType(''));
        $this->assertEquals('QUERELLA', Report::normalizeReportType('INVALIDO'));
    }

    #[Test]
    public function it_belongs_to_user()
    {
        $user = User::factory()->create();
        $report = Report::factory()->create(['user_id' => $user->id]);

        $this->assertInstanceOf(User::class, $report->user);
        $this->assertEquals($user->id, $report->user->id);
    }

    #[Test]
    public function it_has_many_images()
    {
        $report = Report::factory()->create();
        Image::factory()->count(3)->create(['report_id' => $report->id]);

        $this->assertCount(3, $report->images);
    }

    #[Test]
    public function it_gets_all_related_reports()
    {
        $report = Report::factory()->create();
        $childReport = Report::factory()->create();
        $parentReport = Report::factory()->create();

        $report->childReports()->attach($childReport->id);
        $report->parentReports()->attach($parentReport->id);

        $relatedReports = $report->relatedReports();

        $this->assertCount(2, $relatedReports);
    }

    #[Test]
    public function it_validates_unique_report_code()
    {
        Report::factory()->create(['report_code' => 12345]);

        $data = [
            'report_unit' => 'felcc',
            'report_code' => 12345, // Duplicate
            'register_datetime' => '2024-01-15 10:00:00',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $this->expectException(ValidationException::class);
        Report::validate($data);
    }

    #[Test]
    public function it_validates_dates_are_valid()
    {
        $data = [
            'report_unit' => 'FELCC',
            'report_code' => 12345,
            'register_datetime' => 'invalid-date',
            'report_datetime' => '2024-01-15 09:00:00',
            'event_datetime' => '2024-01-15 08:00:00',
            'lng' => -68.1193,
            'lat' => -16.5000,
            'department' => 'La Paz',
            'province' => 'Murillo',
            'municipality' => 'La Paz',
            'area' => 'URBANA',
            'report_type' => 'QUERELLA',
            'complement' => ['nature' => 'ROBO'],
        ];

        $this->expectException(ValidationException::class);
        Report::validate($data);
    }

    #[Test]
    public function it_can_get_units()
    {
        $report = Report::factory()->create(['report_unit' => 'felcv']);

        $units = $report->getUnits();

        $this->assertCount(1, $units);
        $this->assertEquals('felcv', $units->first());
    }
}
