<?php

namespace App\Utils\Person;

use App\Helpers\FileTracker;
use App\Utils\CommonUtils;
use App\Models\Person;
use App\Models\PersonSnapshot;
use Exception;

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
                return $person;
            }
            $photo = collect($photo);
            if ($photo->get("type") === 'existing') {
                $person->photo = $photo->get("filename");
                $person->save();
                return $person;
            } else {
                $path = CommonUtils::saveFile($photo->get("file"), 'database');
                $inSnapshot = $old ? PersonSnapshot::query()->where('photo', $old)->exists() : false;
                if (!$inSnapshot) FileTracker::addToDelete("database/{$old}");
                $filename = basename($path);
                $person->photo = $filename;
                $person->save();
                return $person;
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
            if ($photo->get("type") === 'existing') {
                $snapshot->photo = $photo->get("filename");
                $snapshot->save();
                return $snapshot;
            } else {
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
}
