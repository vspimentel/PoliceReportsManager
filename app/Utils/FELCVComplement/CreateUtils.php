<?php

namespace App\Utils\FELCVComplement;

use App\Http\Services\PersonService;
use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Person;
use App\Utils\Person\CreateUtils as PersonCreate;
use Exception;

class CreateUtils
{
    public static function createPeople(FELCVComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCVComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get('ci'))->first())
                    ? PersonService::updatePerson($found, $data, $i)
                    : PersonService::createPerson($data, $i);
                $complement->people()->attach($person->id, $pivot->all());
                self::createPersonSnapshot($person, $complement);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createPersonSnapshot(Person $person, FELCVComplement $complement)
    {
        try {
            $pivot = FELCVComplementPerson::query()
                ->where('person_id', $person->id)
                ->where('felcv_complement_id', $complement->id)
                ->first();
            $pivot->snapshot()->create($person->toArray());
        } catch (Exception $e) {
            throw $e;
        }
    }
}
