<?php

namespace App\Utils\Person;

use App\Helpers\FileTracker;
use App\Utils\CommonUtils;
use App\Models\Person;
use Exception;

class UpdateUtils
{
    public static function updatePhoto(Person $person, array|null $photo, string|null $old)
    {
        try {
            if ($photo == null) {
                $person->photo = null;
                FileTracker::addToDelete("database/{$old}");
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
                if ($old) FileTracker::addToDelete("database/{$old}");
                $filename = basename($path);
                $person->photo = $filename;
                $person->save();
                return $person;
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
