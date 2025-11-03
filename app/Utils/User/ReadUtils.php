<?php

namespace App\Utils\User;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ReadUtils
{
    public static function filterAuthorizedUsers(Builder $users)
    {
        $user = Auth::user();
        assert($user instanceof User || $user === null);

        $allowedUnits = $user ? $user->hasPermissionToIn('users.view') : [];

        $temporaryPermissions = $user ? $user->activeTemporaryPermissions()->get() : [];
        $allowedUsers = $temporaryPermissions->filter(fn($p) => $p->permission->name == 'users.view')
            ->map(fn($p) => $p->target_id)->toArray();

        if (!empty($allowedUnits) && !in_array('central', $allowedUnits)) {
            $users->whereIn('units.name', $allowedUnits);
        }

        if (!empty($allowedUsers)) {
            $users->orWhereIn('users.id', $allowedUsers);
        }

        return $users;
    }

    public static function filterUsers($users, Request $request)
    {
        if ($request->filled('prompt')) {
            $users->where('users.name', 'like', "%{$request->prompt}%")
                ->orWhere('email', 'like', "%{$request->prompt}%")
                ->orWhere('ci', 'like', "%{$request->prompt}%")
                ->orWhere('phone', 'like', "%{$request->prompt}%");
        }

        if ($request->filled('roles')) {
            $users->whereIn('roles.name', $request->roles);
        }

        if ($request->filled('status') && $request->status !== 'AMBOS') {
            $status = $request->status === 'HABILITADO' ? true : false;
            $users->where('status', $status);
        }

        if ($request->filled('units')) {
            $users->whereIn('units.name', $request->units);
        }

        return $users;
    }
}
