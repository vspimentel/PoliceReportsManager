<?php

namespace App\Utils\FELCVComplement;

use App\Http\Services\PersonService;
use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Person;
use Exception;
use Illuminate\Support\Collection;
use App\Utils\Person\UpdateUtils as PersonUpdate;

class UpdateUtils
{
    public static function updatePeople(FELCVComplement $complement, array $people)
    {
        try {
            foreach ($people as $i => $data) {
                $data = collect($data);
                $pivot = FELCVComplementPerson::validate($data->get("pivot"));
                $person = ($found = Person::where('ci', $data->get("ci"))->first())
                    ? $found : PersonService::createPerson($data, $i);
                $person->units()->firstOrCreate(['unit' => 'felcv']);
                $complement->people()
                    ->wherePivot('person_id', $person->id)
                    ->updateExistingPivot($person->id, $pivot->all());
                self::updatePersonSnapshot($person, $data, $complement);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePersonSnapshot(Person $person, Collection $data, FELCVComplement $complement)
    {
        try {
            $pivot = FELCVComplementPerson::query()
                ->where('person_id', $person->id)
                ->where('felcv_complement_id', $complement->id)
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
}
