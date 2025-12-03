<?php

namespace App\Http\Services;

use App\Models\TemporaryPermission;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use App\Utils\User\CreateUtils as UserCreate;
use App\Utils\User\UpdateUtils as UserUpdate;
use App\Utils\User\ReadUtils as UserRead;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

class UserService
{
    public static function getIndexUsers(Request $request)
    {
        $users = User::query()
            ->select(
                'users.id',
                'users.name',
                'email',
                'photo',
                'phone',
                'ci',
                'rank',
                'status',
                'last_login',
                'roles.name as role',
                'units.name as unit'
            )
            ->join('model_has_roles', 'model_has_roles.model_id', '=', 'users.id')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->join('units', 'units.id', '=', 'roles.unit_id');

        $users = UserRead::filterAuthorizedUsers($users);
        $users = UserRead::filterUsers($users, $request);

        $users->orderBy($request->sortBy ?? 'users.name', $request->order ?? 'asc');
        return $users->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function searchUser(Request $request)
    {
        $prompt = strtoupper($request->get('prompt'));
        $fields = $request->get('fields');
        $search = $request->get('search');
        $unit = $request->get('unit');

        $fields = array_map(function ($field) {
            return "TRIM($field) as $field";
        }, $fields);

        $users = User::query()
            ->selectRaw(implode(', ', $fields))
            ->where(function ($query) use ($search, $prompt) {
                foreach ($search as $field) {
                    $query->orWhereRaw("UPPER($field) LIKE ?", ["%{$prompt}%"]);
                }
            })
            ->distinct()
            ->limit(5);

        if ($unit !== 'all') {
            $users->join('model_has_roles', 'model_has_roles.model_id', '=', 'users.id')
                ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
                ->join('units', 'units.id', '=', 'roles.unit_id')
                ->where('units.name', $unit);
        }

        return $users->get();
    }

    public static function getUser(User $user)
    {
        $user = $user->load([
            'roles.unit',
            'roles.permissions.unit',
            'permissions.unit',
            'activeTemporaryPermissions.permission.unit',
            'activeTemporaryPermissions.target',
            'logs'
        ]);

        return $user;
    }

    public static function createUser(Collection $data)
    {
        try {
            $data = User::validate($data->all());
            $ci = $data->get('ci');
            $names = explode(' ', $data->get('name'));
            $firstLetters = strtoupper(implode('', array_map(fn($name) => $name[0], $names)));
            $data->put('password', bcrypt("{$firstLetters}-{$ci}"));
            $user = User::create($data->except("photo")->toArray());
            $user->assignRole($data->get('role'), $data->get('unit'));
            !empty($data->get('permissions')) && UserCreate::assignPermissions($user, $data->get('permissions'));
            $data->get('photo') && UserCreate::savePhoto($user, $data->get("photo"));
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateUser(User $user, Collection $data)
    {
        try {
            $data = User::validate($data->all(), true);
            $oldPhoto = $user->photo;
            $user->update($data->except("photo")->toArray());
            UserUpdate::updatePhoto($user, $data->get("photo"), $oldPhoto);
            if (Auth::id() !== $user->id) {
                $user->roles()->detach();
                $user->assignRole($data->get('role'), $data->get('unit'));
                UserUpdate::updatePermissions($user, $data->get("permissions"));
            }
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePassword(User $user, Collection $data)
    {
        try {
            $data = User::validatePassword($data->all());
            $user->password = bcrypt($data->get('password'));
            $user->save();
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function deleteUser(User $user)
    {
        try {
            $user->status = false;
            $user->save();
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function restoreUser(User $user)
    {
        try {
            $user->status = true;
            $user->save();
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
