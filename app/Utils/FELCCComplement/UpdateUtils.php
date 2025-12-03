<?php

namespace App\Utils\FELCCComplement;

use App\Http\Services\PersonService;
use App\Models\FELCCComplement;
use App\Models\FELCCComplementPerson;
use App\Models\Person;
use Exception;
use Illuminate\Support\Collection;
use App\Utils\Person\UpdateUtils as PersonUpdate;

class UpdateUtils
{
    public static function updatePeople(FELCCComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCCComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get("ci"))->first())
                    ? $found : PersonService::createPerson($data, $i);
                $person->units()->firstOrCreate(['unit' => 'felcc']);
                $complement->people()
                    ->wherePivot('person_id', $person->id)
                    ->updateExistingPivot($person->id, $pivot->all());
                self::updatePersonSnapshot($person, $data, $complement);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePersonSnapshot(Person $person, Collection $data, FELCCComplement $complement)
    {
        try {
            $pivot = FELCCComplementPerson::query()
                ->where('person_id', $person->id)
                ->where('felcc_complement_id', $complement->id)
                ->first();
            $oldPhoto = $pivot->snapshot?->photo;
            $oldNumber = $pivot->snapshot?->number ?? 1;
            if ($pivot->snapshot()) $pivot->snapshot()->delete();
            $snapshot = $pivot->snapshot()->create(['number' => $oldNumber, ...$data->except("photo")->toArray()]);
            PersonUpdate::updateSnapshotPhoto($snapshot, $data->get("photo"), $oldPhoto);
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
