<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Traits\HasPermissions;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasRoles, HasPermissions;

    protected $fillable = [
        'name',
        'email',
        'password',
        'photo',
        'phone',
        'ci',
        'unit',
        'rank',
        'status',
        'last_login',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'all_roles',
    ];

    protected $appends = [
        'roles',
        'permissions',
    ];

    protected static function boot()
    {
        parent::boot();
        static::retrieved(function ($user) {
            $user->makeHidden('allRoles');
            $user->makeHidden('allPermissions');
        });
    }

    public function getRolesAttribute()
    {
        return $this->allRoles;
    }

    public function getPermissionsAttribute()
    {
        return $this->allPermissions;
    }

    public function allRoles()
    {
        return $this->morphToMany(
            config('permission.models.role'),
            'model',
            config('permission.table_names.model_has_roles'),
            config('permission.column_names.model_morph_key'),
            app(PermissionRegistrar::class)->pivotRole
        );
    }

    public function allPermissions()
    {
        return $this->morphToMany(
            config('permission.models.permission'),
            'model',
            config('permission.table_names.model_has_permissions'),
            config('permission.column_names.model_morph_key'),
            app(PermissionRegistrar::class)->pivotPermission
        );
    }

    public function temporaryPermissions()
    {
        return $this->morphMany(
            TemporaryPermission::class,
            'model'
        );
    }

    public function activeTemporaryPermissions()
    {
        return $this->temporaryPermissions()->where('expires_at', '>', now());
    }

    public function assignUnitRole(string $role, string $unit)
    {
        $unit = Unit::where('name', $unit)->first();
        $teamId = getPermissionsTeamId();
        setPermissionsTeamId($unit->id);
        $this->unsetRelation('roles')->unsetRelation('permissions');
        $this->assignRole($role);
        setPermissionsTeamId($teamId);
    }

    public function hasUnitPermissionTo(string $permission, string $unit)
    {
        $unit = Unit::where('name', $unit)->first();
        $teamId = getPermissionsTeamId();
        setPermissionsTeamId($unit->id);
        $this->unsetRelation('roles')->unsetRelation('permissions');
        $hasPermissionTo = $this->hasPermissionTo($permission);
        setPermissionsTeamId($teamId);
        return $hasPermissionTo;
    }

    public function assignTemporaryPermission(string $permission, string $unit, string $expiresAt, Report | Person | null $target = null)
    {
        if ($this->hasUnitPermissionTo($permission, $unit))
            throw new Exception('El usuario ya cuenta con este permiso.');

        $unit = Unit::where('name', $unit)->first();
        $permission = Permission::where('name', $permission)->first();

        $tempPermission = new TemporaryPermission(['expires_at' => $expiresAt]);
        $tempPermission->permission()->associate($permission);
        $tempPermission->unit()->associate($unit);
        if ($target) $tempPermission->target()->associate($target);
        $this->temporaryPermissions()->save($tempPermission);
    }

    public function hasTemporaryPermissionTo(string $permission, string $unit, Report | Person | null $target = null)
    {
        $hasTempPermission = $this->activeTemporaryPermissions()
            ->whereHas('permission', function ($query) use ($permission) {
                $query->where('name', $permission);
            })
            ->whereHas('unit', function ($query) use ($unit) {
                $query->where('name', $unit);
            });

        if ($target) $hasTempPermission->where('target_type', get_class($target))
            ->where('target_id', $target->id);

        return $hasTempPermission->exists();
    }

    public function canDo(string $permission, string $unit, Report | Person | null $target = null)
    {
        $hasPermissionForAllUnits = $this->hasUnitPermissionTo($permission, 'central')
            || $this->hasTemporaryPermissionTo($permission, 'central');
        if ($hasPermissionForAllUnits) return true;
        else return $this->hasUnitPermissionTo($permission, $unit)
            || $this->hasTemporaryPermissionTo($permission, $unit, $target);
    }

    public function canAccessResource(string $permission, Person | Report $resource)
    {
        return collect($resource->getUnits())
            ->contains(fn($unit) => $this->canDo($permission, $unit, $resource));
    }

    public function hasAnyPermissionTo(string $permission)
    {
        return Unit::all()
            ->some(fn($unit) => $this->canDo($permission, $unit->name));
    }
}
