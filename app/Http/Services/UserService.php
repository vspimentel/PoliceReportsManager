<?php

namespace App\Http\Services;

use App\Models\Person;
use App\Models\User;
use App\Utils\CommonUtils;
use Exception;
use Illuminate\Http\Request;
use App\Utils\User\CreateUtils as UserCreate;
use App\Utils\Person\UpdateUtils as PersonUpdate;
use Illuminate\Validation\ValidationException;
use App\Utils\User\ReadUtils as UserRead;
use Illuminate\Support\Collection;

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

        $users->orderBy($request->sortBy ?? 'name', $request->order ?? 'asc');
        return $users->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function getUser(User $user)
    {
        $user = $user->load([
            'roles.unit',
            'roles.permissions.unit',
            'permissions.unit',
            'temporaryPermissions.permission.unit',
        ]);

        return $user;
    }

    public static function createUser(Collection $data)
    {
        try {
            $data = User::validate($data->all());
            $data->put('password', bcrypt($data->get('ci')));
            $user = User::create($data->except("photo")->toArray());
            $user->assignRole($data->get('role'), $data->get('unit'));
            !empty($data->get('permissions')) && UserCreate::assignPermissions($user, $data->get('permissions'));
            $data->get('photo') && UserCreate::savePhoto($user, $data->get("photo"));
            return $user;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
