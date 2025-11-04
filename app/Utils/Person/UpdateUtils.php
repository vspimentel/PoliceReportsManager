<?php

namespace App\Utils\Person;

use App\Helpers\FileTracker;
use App\Models\Log;
use App\Utils\CommonUtils;
use App\Models\Person;
use App\Models\PersonSnapshot;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UpdateUtils
{
    public static function updatePhoto(Person $person, array|null $photo, string|null $old)
    {
        try {
            if ($photo == null) {
                $person->photo = null;
                $inSnapshot = PersonSnapshot::query()->where('photo', $old)->exists();
                if (!$inSnapshot) FileTracker::addToDelete("database/{$old}");
                $person->save();
                return;
            }
            $photo = collect($photo);
            if ($photo->get("type") === 'new') {
                $path = CommonUtils::saveFile($photo->get("file"), 'database');
                $inSnapshot = $old ? PersonSnapshot::query()->where('photo', $old)->exists() : false;
                if (!$inSnapshot) FileTracker::addToDelete("database/{$old}");
                $filename = basename($path);
                $person->photo = $filename;
                $person->save();
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateSnapshotPhoto(PersonSnapshot $snapshot, array|null $photo, string|null $old)
    {
        try {
            if ($photo == null) {
                $snapshot->photo = null;
                $inPerson = Person::query()->where('photo', $old)->exists();
                $inOther = PersonSnapshot::query()->where('photo', $old)->exists();
                if (!$inPerson && !$inOther) FileTracker::addToDelete("database/{$old}");
                $snapshot->save();
                return $snapshot;
            }
            $photo = collect($photo);
            if ($photo->get("type") === 'new') {
                $path = CommonUtils::saveFile($photo->get("file"), 'database');
                $inPerson = $old ? Person::query()->where('photo', $old)->exists() : false;
                $inOther = $old ? PersonSnapshot::query()->where('photo', $old)->exists() : false;
                if (!$inPerson && !$inOther) FileTracker::addToDelete("database/{$old}");
                $filename = basename($path);
                $snapshot->photo = $filename;
                $snapshot->save();
                return $snapshot;
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createLog(Request $request, Person $person)
    {
        try {
            $request = $request->except(['_method']);
            Auth::user()->logs()->create([
                'action' => 'Editó los datos de perfil con CI ' . $person->ci,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
