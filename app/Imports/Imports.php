<?php

namespace App\Imports;

use App\Imports\FELCC\FELCCReportImport;
use App\Imports\FELCV\FELCVReportImport;

class Imports
{
    public const UNITS = [
        'felcc' => FELCCReportImport::class,
        'felcv' => FELCVReportImport::class,
    ];
}
