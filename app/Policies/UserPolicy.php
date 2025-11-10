<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class UserPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermissionTo('users.view');
    }

    public function view(User $user, User $target): bool
    {
        return $user->hasAnyPermissionTo('users.view')
            && $user->canAccessResource('users.view', $target);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyPermissionTo('users.create');
    }

    public function update(User $user, User $target): bool
    {
        return $user->hasAnyPermissionTo('users.update')
            && $user->canAccessResource('users.update', $target);
    }
}
