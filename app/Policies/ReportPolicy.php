<?php

namespace App\Policies;

use App\Models\Report;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ReportPolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermissionTo('reports.view');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.view')
            && $user->canAccessResource('reports.view', $report);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user, string $unit): bool
    {
        return $user->hasAnyPermissionTo('reports.create')
            && $user->canDo('reports.create', $unit);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.update')
            && $user->canAccessResource('reports.update', $report);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.delete')
            && $user->canAccessResource('reports.delete', $report);
    }
}
