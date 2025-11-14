<?php

namespace App\Utils;

use App\Helpers\FileTracker;
use Exception;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CommonUtils
{
    public static function saveFile($file, $folder = 'database')
    {
        try {
            $path = $file->store($folder, 'public');
            FileTracker::addToSave($path);
            $path = Storage::disk('public')->path($path);
            return $path;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function addIndexToException(ValidationException $e, int|null $index = null): ValidationException
    {
        if ($index ===  null) return $e;
        $errors = [];
        foreach ($e->errors() as $key => $error) {
            $errors["{$key}_{$index}"] = $error;
        }
        return $e->withMessages($errors);
    }
}
