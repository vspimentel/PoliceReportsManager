<?php

namespace App\Imports\FELCV;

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

class FELCVReportImport implements OnEachRow, WithStartRow, SkipsOnFailure, WithValidation, WithChunkReading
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
            '5' => 'required|numeric|before_or_equal:' . $today, // Report date
            '6' => 'required|numeric|before_or_equal:' . $today, // Event date
            '7' => 'nullable|numeric', // Event time
            '8' => 'required|string|max:70', // Department
            '9' => 'required|string|max:70', // Province
            '10' => 'required|string|max:70', // Municipality
            '12' => 'nullable|string|max:70', // Zone
            '13' => 'nullable|string|max:70', // Street
            '14' => 'nullable|string|max:70', // Place
            '15' => 'required|string|regex:/^-?\d{1,4}\.\d{1,8},\s*-?\d{1,4}\.\d{1,8}$/', // Coordinates (lng,lat)
            '23' => 'required|string|max:100', // Complainant name
            '24' => 'nullable|string|max:100', // Unit
            '25' => 'required|string|max:50', // Report type
            '62' => 'nullable|string|max:150', // Investigator
            '63' => 'nullable|string|max:50', // Referral
            '64' => 'nullable|string|max:150', // Prosecutor
            '65' => 'nullable|string', // Observation

            // Complement fields
            '16' => 'nullable|string|max:200', // Nature
            '18' => 'nullable|string|max:100', // Violence type
            '19' => 'nullable|string|max:100', // Aggression type
            '20' => 'nullable|string|max:100', // Division
            '21' => 'nullable|string|max:100', // FELCV unit
            '39' => 'nullable|string|max:100', // Minors situation
            '66' => 'nullable|string|in:SI,SÍ,NO', // Teenage pregnancy

            // Victim fields
            '26' => 'nullable|string|regex:/^[^,-]*(?!\s+[Yy]\s+)[^,-]*$/|max:150', // Victim name
            '27' => 'nullable|string|max:20', // Victim sex
            '29' => 'nullable|numeric|between:0,110', // Age of victim
            '30' => ['nullable', 'max:50', 'regex:/^(\d{7,8}(-[A-Z]{2})?|RESERVA DE IDENTIDAD)$/i'], // Victim CI
            '31' => 'nullable|string|max:50', // Victim nationality
            '32' => 'nullable|string|max:50', // Victim civil status
            '33' => 'nullable|string|max:50', // Victim occupation
            '34' => 'nullable|string|max:50', // Victim education
            '35' => 'nullable|string|max:20', // Victim temperance
            '36' => 'nullable|string|max:50', // Victim disability
            '37' => 'nullable|string|max:50', // Victim days off
            '40' => 'nullable|string|max:50', // Victim relation with the syndicated

            // Syndicated fields
            '41' => 'nullable|string|regex:/^[^,-]*(?!\s+[Yy]\s+)[^,-]*$/|max:150', // Syndicated name
            '43' => 'nullable|string|max:20', // Syndicated sex
            '42' => 'nullable|numeric|between:0,110', // Age of syndicated
            '45' => 'nullable|max:20|regex:/^\d{7,8}(-[A-Z]{2})?$/', // Syndicated CI
            '46' => 'nullable|string|max:50', // Syndicated civil status
            '47' => 'nullable|string|max:50', // Syndicated occupation
            '48' => 'nullable|string|max:50', // Syndicated education
            '49' => 'nullable|string|max:20', // Syndicated temperance
            '50' => 'nullable|string|max:50', // Syndicated nationality
            '51' => 'nullable|string|max:20', // Syndicated legal status
            '52' => 'nullable|string|in:SI,SÍ,NO', // Syndicated protection given
            '53' => 'nullable|string|max:100', // Syndicated cause
            '54' => 'nullable|string|max:100', // Syndicated instrument/military branch
            '55' => 'nullable|string|max:100', // Syndicated grade/military unit
        ];
    }

    public function customValidationMessages(): array
    {
        return [
            '2.unique' => 'El código de denuncias ya fue registrado en el sistema.',
            '15.regex' => 'Las coordenadas no se encuentran en el formato correcto (lng,lat).',
            '29.numeric' => 'La edad de la víctima debe estar entre 0 y 110 años.',
            '42.numeric' => 'La edad del sindicado debe estar entre 0 y 110 años.',
            '30.regex' => 'El CI de la víctima debe tener el formato correcto o "RESERVA DE IDENTIDAD".',
            '45.regex' => 'El CI del sindicado no tiene el formato correcto.',
            '26.regex' => 'No se puede introducir varias víctimas en el mismo campo.',
            '41.regex' => 'No se puede introducir varios sindicados en el mismo campo.',
        ];
    }

    public function customValidationAttributes(): array
    {
        return [
            // Report fields
            '2' => 'código de denuncia',
            '5' => 'fecha de denuncia',
            '6' => 'fecha del evento',
            '7' => 'hora del evento',
            '8' => 'departamento',
            '9' => 'provincia',
            '10' => 'municipio',
            '12' => 'zona',
            '13' => 'calle',
            '14' => 'lugar',
            '15' => 'coordenadas',
            '23' => 'nombre del denunciante',
            '24' => 'unidad',
            '25' => 'tipo de denuncia',
            '62' => 'investigador',
            '63' => 'derivación',
            '64' => 'fiscal',
            '65' => 'observación',

            // Complement fields
            '16' => 'naturaleza',
            '18' => 'tipo de violencia',
            '19' => 'tipo de agresión',
            '20' => 'división',
            '21' => 'unidad de la FELCV',
            '39' => 'situación de los menores',
            '68' => 'embarazo adolescente',

            // Victim fields
            '26' => 'nombre de la víctima',
            '27' => 'sexo de la víctima',
            '29' => 'edad de la víctima',
            '30' => 'CI de la víctima',
            '31' => 'nacionalidad de la víctima',
            '32' => 'estado civil de la víctima',
            '33' => 'ocupación de la víctima',
            '34' => 'educación de la víctima',
            '35' => 'temperancia de la víctima',
            '36' => 'discapacidad de la víctima',
            '37' => 'días de baja de la víctima',
            '40' => 'relación de la víctima con el sindicado',

            // Syndicated fields
            '41' => 'nombre del sindicado',
            '43' => 'sexo del sindicado',
            '42' => 'edad del sindicado',
            '45' => 'CI del sindicado',
            '46' => 'estado civil del sindicado',
            '47' => 'ocupación del sindicado',
            '48' => 'educación del sindicado',
            '49' => 'temperancia del sindicado',
            '50' => 'nacionalidad del sindicado',
            '51' => 'situación jurídica del sindicado',
            '52' => 'protección otorgada al sindicado',
            '53' => 'causa del sindicado',
            '54' => 'instrumento del sindicado',
            '55' => 'grado jerárquico del sindicado',
            '56' => 'rama militar del sindicado',
            '57' => 'unidad militar del sindicado',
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
        $this->logs[] = $report->report_code;
    }

    public function __destruct()
    {
        if (!empty($this->people)) $this->attachUnitsInBulk(array_unique($this->people), 'felcv');
    }

    private function attachUnitsInBulk(array $people, string $unit)
    {
        $records = array_map(fn($id) => ['person_id' => $id, 'unit' => $unit], $people);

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
