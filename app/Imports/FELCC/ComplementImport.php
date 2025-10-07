<?php

namespace App\Imports\FELCC;

use App\Models\FELCCComplement;
use App\Models\Report;

class ComplementImport
{
    public static function createComplement(array $row, Report $report)
    {
        $complement = [
            "nature" => $row[16],
            "division" => $row[20],
            "felcc_unit" => $row[21],
            "cause" => $row[52],
            "means" => $row[54],
            "instrument" => $row[55],
            "death_cause" => $row[18],
            "trafficking_purpose" => $row[18],
        ];

        $complement = FELCCComplement::create($complement);
        $report->complement()->associate($complement);
        $report->save();

        return $complement;
    }
}
