<?php

namespace App\Utils\Person;

use App\Utils\CommonUtils;
use App\Models\Person;
use Exception;

class CreateUtils
{
    public static function savePhoto(Person $person, array $photo)
    {
        try {
            $photo = collect($photo);
            $path = CommonUtils::saveFile($photo->get("file"), 'database');
            $filename = basename($path);
            $person->photo = $filename;
            $person->save();
            return $person;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
