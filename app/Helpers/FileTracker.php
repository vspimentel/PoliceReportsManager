<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Storage;

class FileTracker
{
    protected static array $toSave = [];
    protected static array $toDelete = [];

    public static function addToSave(string $path): void
    {
        self::$toSave[] = $path;
    }

    public static function addToDelete(string $path): void
    {
        self::$toDelete[] = $path;
    }

    public static function commit(): void
    {
        foreach (self::$toDelete as $path) {
            Storage::disk(name: 'public')->delete($path);
        }

        self::$toSave = [];
        self::$toDelete = [];
    }

    public static function rollback(): void
    {
        foreach (self::$toSave as $path) {
            Storage::disk(name: 'public')->delete($path);
        }

        self::$toSave = [];
        self::$toDelete = [];
    }
}
