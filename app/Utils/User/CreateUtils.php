<?php

namespace App\Utils\User;

use App\Utils\CommonUtils;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CreateUtils
{
    public static function savePhoto(User $user, array $photo)
    {
        try {
            $photo = collect($photo);
            $path = CommonUtils::saveFile($photo->get("file"), 'database');
            $filename = basename($path);
            $user->photo = $filename;
            $user->save();
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function assignPermissions(User $user, array $permissions)
    {
        try {
            foreach ($permissions as $permission) {
                $permission = collect($permission);
                $name = "{$permission->get('module')}.{$permission->get('action')}";
                $unit = $permission->get('unit');
                $user->assignPermission($name, $unit);
            }
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createLog(Request $request, User $user)
    {
        try {
            $request = $request->all();
            Auth::user()->logs()->create([
                'action' => 'Registró al usuario con CI ' . $user->ci,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
