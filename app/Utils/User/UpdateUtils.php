<?php

namespace App\Utils\User;

use App\Helpers\FileTracker;
use App\Models\Person;
use App\Models\Report;
use App\Utils\CommonUtils;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UpdateUtils
{
    public static function updatePhoto(User $user, array|null $photo, string|null $old)
    {
        try {
            if ($photo == null) {
                $user->photo = null;
                $user->save();
                if ($old) FileTracker::addToDelete("database/{$old}");
                return;
            }
            $photo = collect($photo);
            if ($photo->get("type") === 'new') {
                $path = CommonUtils::saveFile($photo->get("file"), 'database');
                $filename = basename($path);
                $user->photo = $filename;
                $user->save();
                if ($old) FileTracker::addToDelete("database/{$old}");
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePermissions(User $user, array|null $permissions)
    {
        try {
            $user->permissions()->detach();
            if (!$permissions) return;
            foreach ($permissions as $permission) {
                $permission = collect($permission);
                $name = "{$permission->get('module')}.{$permission->get('action')}";
                $unit = $permission->get('unit');
                $user->assignPermission($name, $unit);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function getTarget(string $module, int $id)
    {
        return match ($module) {
            'users' => User::query()->find($id),
            'reports' => Report::query()->find($id),
            'people' => Person::query()->find($id),
            default => null,
        };
    }

    public static function createLog(Request $request, User $user)
    {
        try {
            $request = $request->except(['_method']);
            Auth::user()->logs()->create([
                'action' => 'Actualizó los datos del usuario con CI ' . $user->ci,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createPasswordLog(User $user)
    {
        try {

            Auth::user()->logs()->create([
                'action' => Auth::id() === $user->id ? 'Modificó su contraseña' : 'Reinició la contraseña del usuario con CI ' . $user->ci,
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
