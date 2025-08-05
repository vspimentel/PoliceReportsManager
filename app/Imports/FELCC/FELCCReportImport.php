<?php

namespace App\Imports\FELCC;

use App\Models\FELCCComplement;
use App\Models\Person;
use App\Models\Report;
use Maatwebsite\Excel\Concerns\OnEachRow;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Row;
use Maatwebsite\Excel\Validators\Failure;

class FELCCReportImport implements OnEachRow, WithStartRow, SkipsOnFailure, WithValidation
{
    private $errors = [];

    public function startRow(): int
    {
        return 3;
    }

    public function rules(): array
    {
        return [
            // Report fields
            '2' => 'required|unique:reports,report_code', // Report code
            '5' => 'required|numeric', // Report date
            '6' => 'required|numeric', // Event date
            '7' => 'nullable|numeric', // Event time
            '8' => 'required|string|max:70', // Department
            '9' => 'required|string|max:70', // Province
            '10' => 'required|string|max:70', // Municipality
            '12' => 'nullable|string|max:70', // Zone
            '13' => 'nullable|string|max:70', // Street
            '14' => 'nullable|string|max:70', // Place
            '15' => 'required|string|regex:/^-?\d{1,4}\.\d{1,8},\s*-?\d{1,4}\.\d{1,8}$/', // Coordinates (lng,lat)
            '16' => 'nullable|string|max:200', // Nature
            '18' => 'nullable|string|max:200', // Death cause / Trafficking purpose
            '20' => 'nullable|string|max:100', // Division
            '21' => 'nullable|string|max:100', // FELCC Unit
            '22' => 'nullable|string|max:100', // Unit
            '23' => 'required|string|max:50', // Report type

            // Victim fields
            '28' => 'nullable|max:20', // Victim CI
            '24' => 'nullable|string|max:150', // Victim name
            '25' => 'nullable|string|max:20', // Victim sex
            '27' => 'nullable|numeric|between:0,100', // Age of victim
            '29' => 'nullable|string|max:50', // Victim nationality
            '30' => 'nullable|string|max:50', // Victim civil status
            '32' => 'nullable|string|max:50', // Victim occupation
            '33' => 'nullable|string|max:20', // Victim disability
            '34' => 'nullable|string|max:50', // Victim relation with the syndicated

            // Syndicated fields
            '41' => 'nullable|max:20', // Syndicated CI
            '35' => 'nullable|string|max:150', // Syndicated name
            '38' => 'nullable|string|max:20', // Syndicated sex
            '40' => 'nullable|numeric|between:0,100', // Age of syndicated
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

            // Other fields
            '52' => 'nullable|string|max:200', // Cause
            '54' => 'nullable|string|max:100', // Means
            '55' => 'nullable|string|max:100', // Instrument
            '56' => 'nullable|string|max:100', // State Property
            '57' => 'nullable|string|max:100', // Car Property
            '58' => 'nullable|string|max:100', // Currency Property
            '59' => 'nullable|string|max:100', // Other Property
            '60' => 'nullable|string|max:150', // Investigator
            '61' => 'nullable|string|max:50', // Referral
            '63' => 'nullable|string|max:150', // Prosecutor
            '64' => 'nullable|string', // Observation
        ];
    }

    public function customValidationMessages(): array
    {
        return [
            '2.unique' => 'El código de reporte ya fue registrado.',
            '15.regex' => 'Las coordenadas no se encuentran en el formato correcto (lng,lat).',
        ];
    }

    public function onRow(Row $row)
    {
        $row = $row->toArray();
        $report = ReportImport::createReport($row);
        $complement = ComplementImport::createComplement($row, $report);
        PersonImport::createPerson($row, 'VICTIMA', $complement);
        PersonImport::createPerson($row, 'SINDICADO', $complement);
        PropertiesImport::createProperties($row, $complement);
    }

    public function onFailure(Failure ...$failures)
    {
        foreach ($failures as $failure) {
            $this->errors[] = [
                'row' => $failure->row(),
                'error' => implode(', ', $failure->errors()),
            ];
        }
    }

    public function getErrors(): array
    {
        return $this->errors;
    }
}
