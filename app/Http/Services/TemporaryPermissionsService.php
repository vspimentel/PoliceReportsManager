<?php

namespace App\Http\Services;

use App\Models\TemporaryPermission;
use App\Models\User;
use Illuminate\Support\Collection;
use App\Utils\User\UpdateUtils as UserUpdate;
use Exception;

class TemporaryPermissionsService
{
    public static function assignTemporaryPermissions(User $user, Collection $data)
    {
        try {
            $data = TemporaryPermission::validate($data->all());

            $action = $data->get('action');
            $module = $data->get('module');
            $permission = "{$module}.{$action}";

            [$value, $unit] = explode('_', $data->get('time'));
            $expiresAt = $unit === 'hours' ? now()->addHours((int)$value) : now()->addDays((int)$value);

            $target = $data->get('target') ? UserUpdate::getTarget($data->get('module'), $data->get('target')) : null;

            $user->assignTemporaryPermission($permission, $data->get('unit'), $expiresAt, $target);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function removeTemporaryPermission(User $user, int $id)
    {
        try {
            $user->temporaryPermissions()->where('id', $id)->delete();
        } catch (Exception $e) {
            throw $e;
        }
    }
}
