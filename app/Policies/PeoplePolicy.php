<?php

namespace App\Policies;

use App\Models\Person;
use App\Models\Report;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class PeoplePolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermissionTo('people.view');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Person $person): bool
    {
        return $user->hasAnyPermissionTo('people.view')
            && $user->canAccessResource('people.view', $person);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Person $person): bool
    {
        return $user->hasAnyPermissionTo('people.update')
            && $user->canAccessResource('people.update', $person);
    }
}
