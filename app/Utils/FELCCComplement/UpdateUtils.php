<?php

namespace App\Utils\FELCCComplement;

use App\Models\FELCCComplement;
use Exception;
use Illuminate\Validation\ValidationException;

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
}
