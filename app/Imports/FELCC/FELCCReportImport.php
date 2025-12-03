<?php

namespace App\Imports\FELCC;

use DateTime;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\OnEachRow;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Row;
use Maatwebsite\Excel\Validators\Failure;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use Throwable;

class FELCCReportImport implements OnEachRow, WithStartRow, SkipsOnFailure, WithValidation, WithChunkReading
{
    private $errors = [];
    private $people = [];
    private $logs = [];

    public function __construct()
    {
        ini_set('max_execution_time', 0);
    }

    public function chunkSize(): int
    {
        return 2000;
    }
    public function startRow(): int
    {
        return 3;
    }

    public function rules(): array
    {
        $today = Date::dateTimeToExcel(new DateTime('today'));

        return [
            // Report fields
            '2' => 'required|unique:reports,report_code', // Report code
            '5' => 'required|numeric|max:' . $today, // Report date
            '6' => 'required|numeric|max:' . $today, // Event date
            '7' => 'nullable|numeric', // Event time
            '8' => 'required|string|max:70', // Department
            '9' => 'required|string|max:70', // Province
            '10' => 'required|string|max:70', // Municipality
            '12' => 'nullable|string|max:70', // Zone
            '13' => 'nullable|string|max:70', // Street
            '14' => 'nullable|string|max:70', // Place
            '15' => 'required|string|regex:/^-?\d{1,4}\.\d{1,8},\s*-?\d{1,4}\.\d{1,8}$/', // Coordinates (lng,lat)
            '22' => 'nullable|string|max:100', // Unit
            '23' => 'required|string|max:50', // Report type
            '60' => 'nullable|string|max:150', // Investigator
            '61' => 'nullable|string|max:50', // Referral
            '63' => 'nullable|string|max:150', // Prosecutor
            '64' => 'nullable|string', // Observation

            // Complement fields
            '16' => 'required|string|max:200', // Nature
            '18' => 'nullable|string|max:200', // Death cause/Trafficking purpose
            '20' => 'nullable|string|max:100', // Division
            '21' => 'nullable|string|max:100', // FELCC Unit
            '52' => 'nullable|string|max:200', // Cause
            '54' => 'nullable|string|max:100', // Means
            '55' => 'nullable|string|max:100', // Instrument

            // Victim fields
            '28' => 'nullable|max:20|regex:/^\d{7,8}(-[A-Z]{2})?$/', // Victim CI
            '24' => 'nullable|string|regex:/^[^,-]*(?!\s+[Yy]\s+)[^,-]*$/|max:150', // Victim name
            '25' => 'nullable|string|max:20', // Victim sex
            '27' => 'nullable|numeric|between:0,110', // Age of victim
            '29' => 'nullable|string|max:50', // Victim nationality
            '30' => 'nullable|string|max:50', // Victim civil status
            '31' => 'nullable|string|max:20', // Victim temperance
            '32' => 'nullable|string|max:50', // Victim occupation
            '33' => 'nullable|string|max:20', // Victim disability
            '34' => 'nullable|string|max:50', // Victim relation with the syndicated

            // Syndicated fields
            '41' => 'nullable|max:20|regex:/^\d{7,8}(-[A-Z]{2})?$/', // Syndicated CI
            '35' => 'nullable|string|regex:/^[^,-]*(?!\s+[Yy]\s+)[^,-]*$/|max:150', // Syndicated name
            '38' => 'nullable|string|max:20', // Syndicated sex
            '40' => 'nullable|numeric|between:0,110', // Age of syndicated
            '42' => 'nullable|string|max:50', // Syndicated nationality
            '43' => 'nullable|string|max:50', // Syndicated civil status
            '45' => 'nullable|string|max:50', // Syndicated occupation
            '46' => 'nullable|string|max:20', // Syndicated legal status
            '49' => 'nullable|string|max:100', // Syndicated grade
            '50' => 'nullable|string|max:50', // Syndicated military branch
            '51' => 'nullable|string|max:100', // Syndicated military unit
            '37' => 'nullable|string|max:100', // Syndicated alias
            '44' => 'nullable|string|max:20', // Syndicated temperance
            '48' => 'nullable|string|max:200', // Syndicated modus operandi

            // Property fields
            '56' => 'nullable|string|max:100', // State Property
            '57' => 'nullable|string|max:100', // Car Property
            '58' => 'nullable|string|max:100', // Currency Property
            '59' => 'nullable|string|max:100', // Other Property

        ];
    }

    public function customValidationMessages(): array
    {
        return [
            '2.unique' => 'El código de denuncias ya fue registrado en el sistema.',
            '5.max' => 'La fecha de denuncia no puede ser una fecha futura.',
            '6.max' => 'La fecha del hecho no puede ser una fecha futura.',
            '15.regex' => 'Las coordenadas no se encuentran en el formato correcto (lng,lat).',
            '27.numeric' => 'La edad de la víctima debe estar entre 0 y 110 años.',
            '40.numeric' => 'La edad del sindicado debe estar entre 0 y 110 años.',
            '28.regex' => 'El CI de la víctima no tiene el formato correcto.',
            '41.regex' => 'El CI del sindicado no tiene el formato correcto.',
            '24.regex' => 'No se puede introducir varias víctimas en el mismo campo.',
            '35.regex' => 'No se puede introducir varios sindicados en el mismo campo.',
        ];
    }

    public function customValidationAttributes(): array
    {
        return [
            // Report fields
            '2' => 'código de denuncia',
            '5' => 'fecha de denuncia',
            '6' => 'fecha del hecho',
            '7' => 'hora del hecho',
            '8' => 'departamento',
            '9' => 'provincia',
            '10' => 'municipio',
            '12' => 'zona',
            '13' => 'calle',
            '14' => 'lugar',
            '15' => 'coordenadas',
            '22' => 'unidad',
            '23' => 'tipo de denuncia',
            '60' => 'investigador',
            '61' => 'remisión',
            '63' => 'fiscal',
            '64' => 'observación',

            // Campos complementarios
            '16' => 'naturaleza',
            '18' => 'causa de muerte/fin de trata y tráfico',
            '20' => 'división',
            '21' => 'unidad de la FELCC',
            '52' => 'causa',
            '54' => 'medio',
            '55' => 'instrumento',

            // Campos de la víctima
            '28' => 'CI de la víctima',
            '24' => 'nombre de la víctima',
            '25' => 'sexo de la víctima',
            '27' => 'edad de la víctima',
            '29' => 'nacionalidad de la víctima',
            '30' => 'estado civil de la víctima',
            '31' => 'temperancia de la víctima',
            '32' => 'ocupación de la víctima',
            '33' => 'discapacidad de la víctima',
            '34' => 'relación con el sindicado',

            // Campos del sindicado
            '41' => 'CI del sindicado',
            '35' => 'nombre del sindicado',
            '38' => 'sexo del sindicado',
            '40' => 'edad del sindicado',
            '42' => 'nacionalidad del sindicado',
            '43' => 'estado civil del sindicado',
            '45' => 'ocupación del sindicado',
            '46' => 'estatus legal del sindicado',
            '49' => 'grado del sindicado',
            '50' => 'rama militar del sindicado',
            '51' => 'unidad militar del sindicado',
            '37' => 'alias del sindicado',
            '44' => 'temperancia del sindicado',
            '48' => 'modus operandi del sindicado',

            // Campos de bienes
            '56' => 'inmueble',
            '57' => 'vehículo',
            '58' => 'divisas',
            '59' => 'otros bienes',
        ];
    }

    public function onRow(Row $row)
    {
        $row = $row->toArray();
        $report = ReportImport::createReport($row);
        $complement = ComplementImport::createComplement($row, $report);
        $victim = PersonImport::createPerson($row, 'VICTIMA', $complement);
        $syndicated = PersonImport::createPerson($row, 'SINDICADO', $complement);
        if ($victim) $this->people[] = $victim->id;
        if ($syndicated) $this->people[] = $syndicated->id;
        PropertiesImport::createProperties($row, $complement);
        $this->logs[] = $report->report_code;
    }

    public function __destruct()
    {
        try {
            if (!empty($this->people)) $this->attachUnitsInBulk(array_unique($this->people), 'felcc');
        } catch (Throwable $e) {
        }
    }

    private function attachUnitsInBulk(array $people, string $unit)
    {
        $records = array_map(fn($id) => [
            'person_id' => $id,
            'unit' => $unit,
        ], $people);

        DB::table('person_units')->upsert(
            $records,
            ['person_id', 'unit']
        );
    }

    public function onFailure(Failure ...$failures)
    {
        foreach ($failures as $failure) {
            $exists = array_filter(
                $this->errors,
                fn($error) => $error['row'] === $failure->row()
            );

            if (!empty($exists)) continue;

            $this->errors[] = [
                'row' => $failure->row(),
                'message' => $failure->errors()[0],
            ];
        }
    }

    public function getErrors(): array
    {
        return $this->errors;
    }

    public function getLogs(): array
    {
        return $this->logs;
    }
}
