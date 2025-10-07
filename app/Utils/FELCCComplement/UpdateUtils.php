<?php

namespace App\Utils\FELCCComplement;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\FELCCComplementPerson;
use App\Models\Person;
use Exception;

class UpdateUtils
{
    public static function updatePeople(FELCCComplement $complement, array $people)
    {
        try {
            $complement->people()->detach();
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCCComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get('ci'))->first())
                    ? PersonService::updatePerson($found, $data->only('photo', 'id'), $i)
                    : PersonService::createPerson($data, $i);
                $complement->people()->attach($person->id, $pivot->all());
                $pivot = FELCCComplementPerson::query()
                    ->where('person_id', $person->id)
                    ->where('felcc_complement_id', $complement->id)
                    ->first();
                if ($pivot->snapshot()) $pivot->snapshot()->delete();
                $pivot->snapshot()->create($data->all());
            }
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
