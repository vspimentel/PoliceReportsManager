<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class LogPolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can import models.
     */
    public function readLogs(User $user, User $target): bool
    {
        if ($user->id === $target->id) return true;

        return $user->hasAnyPermissionTo('users.view')
            && $user->canDo('users.view', $target);
    }
}
