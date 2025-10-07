<?php

namespace App\Utils\FELCVComplement;

use App\Http\Services\PersonService;
use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Person;
use Exception;

class UpdateUtils
{
    public static function updatePeople(FELCVComplement $complement, array $people)
    {
        try {
            $complement->people()->detach();
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCVComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get("ci"))->first())
                    ? PersonService::updatePerson($found, $data->only("photo", "id"), $i)
                    : PersonService::createPerson($data, $i);
                $complement->people()->attach($person->id, $pivot->all());
                $pivot = FELCVComplementPerson::query()
                    ->where('person_id', $person->id)
                    ->where('felcv_complement_id', $complement->id)
                    ->first();
                if ($pivot->snapshot()) $pivot->snapshot()->delete();
                $pivot->snapshot()->create($data->all());
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
