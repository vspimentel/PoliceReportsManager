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
                return $person;
            }
            if ($photo['type'] === 'existing') {
                $person->photo = $photo['filename'];
                return $person;
            }
            $path = CommonUtils::saveFile($photo['file'], 'database');
            if ($old) FileTracker::addToDelete("database/{$old}");
            $filename = basename($path);
            $person->photo = $filename;
            return $person;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
