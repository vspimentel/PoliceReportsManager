<?php

namespace App\Utils\FELCVComplement;

use App\Http\Services\PersonService;
use App\Models\FELCVComplement;
use App\Models\Person;
use Exception;

class CreateUtils
{
    public static function createPeople(FELCVComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $person) {
                $pivot = FELCVComplement::validatePivot($person['pivot']);
                $person = ($found = Person::where('ci', $person['ci'])->first())
                    ? PersonService::updatePerson($found, $person, $i)
                    : PersonService::createPerson($person, $i);
                $complement->people()->attach($person->id, $pivot);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
