<?php

namespace App\Imports\FELCC;

use App\Models\FELCCComplement;

class PropertiesImport
{
    public static function createProperties(array $row, FELCCComplement $complement)
    {
        if ($row[56] !== null && $row[56] != 'NINGUNO') {
            $complement->properties()->create([
                'type' => 'INMUEBLES',
                'description' => $row[56],
                'value' => 0
            ]);
        }
        if ($row[57] !== null && $row[57] != 'NINGUNO') {
            $complement->properties()->create([
                'type' => 'VEHÍCULOS',
                'description' => $row[57],
                'value' => 0
            ]);
        }
        if ($row[58] !== null && $row[58] != 'NINGUNO') {
            $complement->properties()->create([
                'type' => 'DIVISAS',
                'description' => $row[58],
                'value' => 0
            ]);
        }
        if ($row[59] !== null && $row[59] != 'NINGUNO') {
            $complement->properties()->create([
                'type' => 'OTROS',
                'description' => $row[59],
                'value' => 0
            ]);
        }
    }
}
