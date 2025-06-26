<?php

namespace App\Utils\FELCCComplement;

use App\Models\FELCCComplement;
use Exception;

class UpdateUtils
{
    public static function updatePeople(FELCCComplement $complement, array $people)
    {
        try {
            $complement->people()->detach();
            CreateUtils::createPeople($complement, $people);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateProperties(FELCCComplement $complement, array $properties)
    {
        try {
            $complement->properties()->delete();
            CreateUtils::createProperties($complement, $properties);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
