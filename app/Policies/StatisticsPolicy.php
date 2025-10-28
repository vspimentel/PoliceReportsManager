<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class StatisticsPolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any models.
     */
    public function viewStatistics(User $user): bool
    {
        return $user->hasAnyPermissionTo('statistics.view');
    }
}
