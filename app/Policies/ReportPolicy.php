<?php

namespace App\Policies;

use App\Models\Report;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ReportPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermissionTo('reports.view');
    }

    public function view(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.view')
            && $user->canAccessResource('reports.view', $report);
    }

    public function create(User $user, string $unit): bool
    {
        return $user->hasAnyPermissionTo('reports.create')
            && $user->canDo('reports.create', $unit);
    }

    public function update(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.update')
            && $user->canAccessResource('reports.update', $report);
    }

    public function delete(User $user, Report $report): bool
    {
        return $user->hasAnyPermissionTo('reports.delete')
            && $user->canAccessResource('reports.delete', $report);
    }
}
