<?php

namespace App\Utils\User;

use App\Models\User;
use Exception;
use Illuminate\Support\Facades\Auth;

class DeleteUtils
{
    public static function createBanLog(User $user)
    {
        try {
            Auth::user()->logs()->create([
                'action' => 'Inhabilitó al usuario con CI ' . $user->ci,
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createUnbanLog(User $user)
    {
        try {
            Auth::user()->logs()->create([
                'action' => 'Habilitó al usuario con CI ' . $user->ci,
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
