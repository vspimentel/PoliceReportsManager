<?php

namespace App\Imports\FELCV;

use App\Models\FELCVComplement;
use App\Models\Report;

class ComplementImport
{
    public static function createComplement(array $row, Report $report)
    {
        $teenagePregnancy = $row[66] == 'SI' || $row[66] == 'Sí';

        $complement = [
            "nature" => $row[16],
            "division" => $row[20],
            "felcv_unit" => $row[21],
            'aggression_type' => $row[19],
            'violence_type' => $row[18],
            'minors_situation' => $row[39],
            'teenage_pregnancy' => $teenagePregnancy,
        ];

        $complement = FELCVComplement::create($complement);
        $report->complement()->associate($complement);
        $report->save();

        return $complement;
    }
}
