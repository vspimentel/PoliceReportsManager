<?php

namespace App\Http\Utils;

use App\Models\Person;

class PersonUtils
{
    public static function savePhoto(Person $person, $photo)
    {
        $path = CommonUtils::saveFile($photo, 'database');
        $filename = basename($path);
        $person->photo = $filename;
        return $person;
    }
}
