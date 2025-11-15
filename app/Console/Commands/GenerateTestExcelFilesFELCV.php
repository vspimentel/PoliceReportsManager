<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class GenerateTestExcelFilesFELCV extends Command
{
    protected $signature = 'test:generate-excel-felcv';
    protected $description = 'Generate test Excel files for FELCV report imports';

    private const REQUIRED_COLUMNS = 67;

    public function handle()
    {
        $this->info('Generating FELCV test Excel files...');
        $fixturesPath = base_path('tests/Fixtures');

        if (!is_dir($fixturesPath)) mkdir($fixturesPath, 0755, true);

        $this->generateValidReport();
        $this->info('✓ felcv_valid_report.xlsx');

        $this->generateInvalidCoordinates();
        $this->info('✓ felcv_invalid_coordinates.xlsx');

        $this->generateInvalidCI();
        $this->info('✓ felcv_invalid_ci.xlsx');

        $this->generateInvalidAge();
        $this->info('✓ felcv_invalid_age.xlsx');

        $this->generateDuplicateCode();
        $this->info('✓ felcv_duplicate_code.xlsx');

        $this->generateWithPeople();
        $this->info('✓ felcv_with_people.xlsx');

        $this->generateLargeFile();
        $this->info('✓ felcv_large_file.xlsx');

        $this->newLine();
        $this->info('✓ FELCV test Excel files generated successfully in tests/Fixtures/');

        return 0;
    }

    /**
     * Llena una fila del Excel con valores, rellenando con '' las columnas faltantes
     */
    private function fillRow(Spreadsheet $spreadsheet, int $rowNumber, array $values): void
    {
        $sheet = $spreadsheet->getActiveSheet();

        $fullRow = array_fill(0, self::REQUIRED_COLUMNS, '');

        foreach ($values as $index => $value) {
            $fullRow[$index] = $value;
        }

        foreach ($fullRow as $colIndex => $value) {
            $columnLetter = Coordinate::stringFromColumnIndex($colIndex + 1);
            $sheet->setCellValue("{$columnLetter}{$rowNumber}", $value);
        }
    }

    private function generateValidReport()
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $sheet->setCellValue('A1', 'DENUNCIAS FELCV');
        $sheet->setCellValue('A2', 'DATOS DE LAS DENUNCIAS');

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCV-2024-001',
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
            16 => 'VIOLENCIA FISICA',
            18 => 'FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            24 => 'FELCV CENTRAL',
            25 => 'DENUNCIA VERBAL O ESCRITA',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_valid_report.xlsx'));
    }

    private function generateInvalidCoordinates()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCV-2024-002',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => 'COORDENADAS INVALIDAS', // Invalid format
            16 => 'VIOLENCIA FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            25 => 'DENUNCIA VERBAL O ESCRITA',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_invalid_coordinates.xlsx'));
    }

    private function generateInvalidCI()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCV-2024-003',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENCIA FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            25 => 'DENUNCIA VERBAL O ESCRITA',
            26 => 'JUAN PEREZ',
            30 => 'ABC123XYZ', // Invalid CI
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_invalid_ci.xlsx'));
    }

    private function generateInvalidAge()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCV-2024-004',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENCIA FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            25 => 'DENUNCIA VERBAL O ESCRITA',
            26 => 'JUAN PEREZ',
            29 => 150, // Invalid age
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_invalid_age.xlsx'));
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
            16 => 'VIOLENCIA FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            25 => 'DENUNCIA VERBAL O ESCRITA',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_duplicate_code.xlsx'));
    }

    private function generateWithPeople()
    {
        $spreadsheet = new Spreadsheet();

        $this->fillRow($spreadsheet, 3, [
            2 => 'FELCV-2024-005',
            5 => 45261,
            6 => 45260,
            7 => 0.5,
            8 => 'LA PAZ',
            9 => 'MURILLO',
            10 => 'LA PAZ',
            15 => '-68.1193, -16.5000',
            16 => 'VIOLENCIA FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            25 => 'DENUNCIA VERBAL O ESCRITA',
            26 => 'ANA GARCIA',
            27 => 'FEMENINO',
            29 => 32,
            30 => '11223344',
            31 => 'BOLIVIANA',
            32 => 'CASADA',
            41 => 'CARLOS RAMIREZ',
            43 => 'MASCULINO',
            42 => 35,
            45 => '55667788',
            46 => 'CASADO',
            50 => 'BOLIVIANA',
        ]);

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_with_people.xlsx'));
    }

    private function generateLargeFile()
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $sheet->setCellValue('A1', 'DENUNCIAS FELCV');
        $sheet->setCellValue('A2', 'DATOS DE LAS DENUNCIAS');

        $data = [
            2 => 'FELCV-2024-001',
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
            16 => 'VIOLENCIA FISICA',
            18 => 'FISICA',
            20 => 'VIOLENCIA DOMESTICA',
            21 => 'FELCV LA PAZ',
            23 => 'MARIA LOPEZ',
            24 => 'FELCV CENTRAL',
            25 => 'DENUNCIA VERBAL O ESCRITA',
        ];

        // Generate 10 rows
        for ($row = 3; $row <= 12; $row++) {
            $data[2] = "00{$row}";
            $this->fillRow($spreadsheet, $row, $data);
        }

        $writer = new Xlsx($spreadsheet);
        $writer->save(base_path('tests/Fixtures/felcv_large_file.xlsx'));
    }
}
