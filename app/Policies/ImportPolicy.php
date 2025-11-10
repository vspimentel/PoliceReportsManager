<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ImportPolicy
{
    use HandlesAuthorization;

    public function importReports(User $user, string $unit): bool
    {
        return $user->hasAnyPermissionTo('reports.create')
            && $user->canDo('reports.create', $unit);
    }
}
