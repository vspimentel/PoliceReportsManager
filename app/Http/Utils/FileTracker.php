<?php

namespace App\Http\Utils;

use Illuminate\Support\Facades\Storage;

class FileTracker
{
    protected static array $paths = [];

    public static function add(string $path): void
    {
        self::$paths[] = $path;
    }

    public static function rollback(): void
    {
        foreach (self::$paths as $path) {
            Storage::disk(name: 'public')->delete($path);
        }

        self::$paths = [];
    }

    public static function clear(): void
    {
        self::$paths = [];
    }
}
