<?php

namespace App\Utils\TemporaryPermission;

use App\Models\User;
use Exception;
use Illuminate\Support\Facades\Auth;

class DeleteUtils
{
    public static function createLog(User $user)
    {
        try {
            Auth::user()->logs()->create([
                'action' => 'Revocó un permiso temporal al usuario con CI ' . $user->ci,
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
