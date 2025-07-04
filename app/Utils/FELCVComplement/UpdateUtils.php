<?php

namespace App\Utils\FELCVComplement;

use App\Models\FELCVComplement;
use Exception;

class UpdateUtils
{
    public static function updatePeople(FELCVComplement $complement, array $people)
    {
        try {
            $complement->people()->detach();
            CreateUtils::createPeople($complement, $people);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
