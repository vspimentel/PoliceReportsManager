<?php

namespace App\Utils\FELCCComplement;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\FELCCComplementPerson;
use App\Models\FELCCProperty;
use App\Models\Person;
use Exception;

class CreateUtils
{
    public static function createPeople(FELCCComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCCComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get('ci'))->first())
                    ? PersonService::updatePerson($found, $data, $i)
                    : PersonService::createPerson($data, $i);
                $person->units()->firstOrCreate(['unit' => 'felcc']);
                $complement->people()->attach($person->id, $pivot->all());
                self::createPersonSnapshot($person, $complement);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createPersonSnapshot(Person $person, FELCCComplement $complement)
    {
        try {
            $pivot = FELCCComplementPerson::query()
                ->where('person_id', $person->id)
                ->where('felcc_complement_id', $complement->id)
                ->first();
            $pivot->snapshot()->create(['number' => $person->snapshots, ...$person->toArray()]);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createProperties(FELCCComplement $complement, array $properties)
    {
        try {
            foreach ($properties as $data) {
                $data = collect($data);
                $data = FELCCProperty::validate($data->all());
                $complement->properties()->create($data->all());
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
