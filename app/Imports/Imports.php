<?php

namespace App\Imports;

use App\Imports\FELCC\FELCCReportImport;

class Imports
{
    public const CLASSES = [
        'felcc' => FELCCReportImport::class,
    ];
}
