<?php

namespace App\Http\Utils;

use Exception;
use Illuminate\Support\Facades\Storage;

class CommonUtils
{
    public static function saveFile($file, $folder = 'database')
    {
        try {
            $path = $file->store($folder, 'public');
            FileTracker::add($path);
            $path = Storage::disk('public')->path($path);
            return $path;
        } catch (Exception $e) {
            throw new Exception("Error saving file: " . $e->getMessage());
        }
    }
}
