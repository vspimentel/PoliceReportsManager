<?php

namespace App\Utils\FELCCComplement;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\Person;
use Exception;
use Illuminate\Validation\ValidationException;

class CreateUtils
{
    public static function createPeople(FELCCComplement $complement, array $people)
    {
        try {
            foreach ($people as $person) {
                $pivot = FELCCComplement::validatePivot($person['pivot']);
                if ($found = Person::where('ci', $person['ci'])->first()) {
                    $person = PersonService::updatePerson($found, $person);
                } else {
                    $person = PersonService::createPerson($person);
                }
                $complement->people()->attach($person->id, $pivot);
            }
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
