<?php

namespace App\Http\Utils;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\Person;
use Exception;
use Illuminate\Validation\ValidationException;

class FELCCComplementUtils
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
            throw new Exception('Error creating report: ' . $e->getMessage());
        }
    }

    public static function updatePeople(FELCCComplement $complement, array $people)
    {
        try {
            $complement->people()->detach();
            self::createPeople($complement, $people);
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception('Error updating report: ' . $e->getMessage());
        }
    }
}
