<?php

namespace App\Utils\TemporaryPermission;

use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CreateUtils
{
    public static function createLog(Request $request, User $user)
    {
        try {
            $request = $request->all();
            Auth::user()->logs()->create([
                'action' => 'Otorgó un permiso temporal al usuario con CI ' . $user->ci,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
