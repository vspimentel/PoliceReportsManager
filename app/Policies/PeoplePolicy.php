<?php

namespace App\Policies;

use App\Models\Person;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PeoplePolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermissionTo('people.view');
    }

    public function view(User $user, Person $person): bool
    {
        return $user->hasAnyPermissionTo('people.view')
            && $user->canAccessResource('people.view', $person);
    }

    public function update(User $user, Person $person): bool
    {
        return $user->hasAnyPermissionTo('people.update')
            && $user->canAccessResource('people.update', $person);
    }
}
