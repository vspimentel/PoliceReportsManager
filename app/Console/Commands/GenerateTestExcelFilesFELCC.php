<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class GenerateTestExcelFilesFELCC extends Command
{
    protected $signature = 'test:generate-excel-felcc';
    protected $description = 'Generate test Excel files for FELCC report imports';
    private const REQUIRED_COLUMNS = 65;

    public function handle()
    {
        $this->info('Generating test Excel files...');
        $fixturesPath = base_path('tests/Fixtures');

        if (!is_dir($fixturesPath)) mkdir($fixturesPath, 0755, true);

        $this->generateValidReport();
        $this->info('✓ felcc_valid_report.xlsx');

        $this->generateInvalidCoordinates();
        $this->info('✓ felcc_invalid_coordinates.xlsx');

        $this->generateInvalidCI();
        $this->info('✓ felcc_invalid_ci.xlsx');

        $this->generateInvalidAge();
        $this->info('✓ felcc_invalid_age.xlsx');

        $this->generateDuplicateCode();
        $this->info('✓ felcc_duplicate_code.xlsx');

        $this->generateWithPeople();
        $this->info('✓ felcc_with_people.xlsx');

        $this->generateWithProperties();
        $this->info('✓ felcc_with_properties.xlsx');

        $this->generateLargeFile();
        $this->info('✓ felcc_large_file.xlsx');

        $this->newLine();
        $this->info('✓ Test Excel files generated successfully in tests/Fixtures/');

        return 0;
    }

    private function fillRow(Spreadsheet $spreadsheet, int $number, array $values): void
    {
        $sheet = $spreadsheet->getActiveSheet();

        $row = array_fill(0, self::REQUIRED_COLUMNS, '');

        foreach ($values as $index => $value) {
            $row[$index] = $value;
        }

        foreach ($row as $colIndex => $value) {
            $letter = Coordinate::stringFromColumnIndex($colIndex + 1);
            $sheet->setCellValue("{$letter}{$number}", $value);
        }
    }
    private function generateValidReport()
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $sheet->setCellValue('A1', 'DENUNCIAS FELCC');
        $sheet->setCellValue('A2', 'DATOS DE LAS DENUNCIAS');

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-001',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            12 => 'SOPOCACHI',
            13 => 'AV. ARCE',
            14 => 'EDIFICIO X',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            22 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_valid_report.xlsx'));
    }

    private function generateInvalidCoordinates()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-002',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => 'COORDENADAS INVALIDAS', // Invalid coordinates
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_invalid_coordinates.xlsx'));
    }

    private function generateInvalidCI()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-003',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
            24 => 'JUAN PEREZ',
            28 => 'ABC123XYZ', // Invalid CI
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_invalid_ci.xlsx'));
    }

    private function generateInvalidAge()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-004',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
            24 => 'JUAN PEREZ',
            27 => 150, // Invalid age
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_invalid_age.xlsx'));
    }

    private function generateDuplicateCode()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => '001', // Duplicate code
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_duplicate_code.xlsx'));
    }

    private function generateWithPeople()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-005',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
            // Victim
            24 => 'JUAN PEREZ',
            25 => 'MASCULINO',
            27 => 35,
            28 => '12345678',
            29 => 'BOLIVIANA',
            30 => 'SOLTERO',
            // Syndicated
            35 => 'PEDRO GOMEZ',
            38 => 'MASCULINO',
            40 => 28,
            41 => '87654321',
            42 => 'BOLIVIANA',
            43 => 'CASADO',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_with_people.xlsx'));
    }

    private function generateWithProperties()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCC-2024-006',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'ROBO AGRAVADO',
            20 => 'ROBOS',
            21 => 'FELCC LA PAZ',
            23 => 'ROBO',
            // Properties
            56 => 'CASA EN AV. ARCE',
            57 => 'TOYOTA COROLLA PLACA 1234ABC',
            58 => '5000 BS',
            59 => 'LAPTOP DELL',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_with_properties.xlsx'));
    }

    private function generateLargeFile()
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $sheet->setCellValue('A1', 'DENUNCIAS FELCC');
        $sheet->setCellValue('A2', 'DATOS DE LAS DENUNCIAS');

        $data = [
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            12 => 'SOPOCACHI',
            13 => 'AV. ARCE',
            14 => 'EDIFICIO X',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENTA',
            20 => 'HOMICIDIOS',
            21 => 'FELCC LA PAZ',
            22 => 'FELCC LA PAZ',
            23 => 'HOMICIDIO',
        ];

        // Generate 10 rows
        for ($row = 3; $row <= 12; $row++) {
            $data[2] = "00{$row}";
            $this->fillRow($spreadsheet, $row, $data);
        }

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcc_large_file.xlsx'));
    }
}
