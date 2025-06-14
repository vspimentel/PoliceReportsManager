<?php

namespace App\Utils\Person;

use App\Utils\CommonUtils;
use App\Models\Person;
use Exception;

class CreateUtils
{
    public static function savePhoto(Person $person, $photo)
    {
        try {
            $path = CommonUtils::saveFile($photo['file'], 'database');
            $filename = basename($path);
            $person->photo = $filename;
            return $person;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
