<?php

namespace App\Utils;

use App\Helpers\FileTracker;
use Exception;
use Illuminate\Support\Facades\Storage;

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
            throw new Exception("Error al guardar la imagen: " . $e->getMessage());
        }
    }
}
