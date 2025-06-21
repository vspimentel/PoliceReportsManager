<?php

namespace App\Utils\FELCCComplement;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\Person;
use Exception;

class CreateUtils
{
    public static function createPeople(FELCCComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $person) {
                $pivot = FELCCComplement::validatePivot($person['pivot']);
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
