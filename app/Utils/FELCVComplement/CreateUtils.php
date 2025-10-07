<?php

namespace App\Utils\FELCVComplement;

use App\Http\Services\PersonService;
use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Person;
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
                $pivot = FELCVComplementPerson::query()
                    ->where('person_id', $person->id)
                    ->where('felcv_complement_id', $complement->id)
                    ->first();
                $pivot->snapshot()->create($data->all());
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
