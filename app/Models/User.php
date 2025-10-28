<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'photo',
        'phone',
        'ci',
        'rank',
        'status',
        'last_login',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    public function roles()
    {
        return $this->morphToMany(Role::class, 'model', 'model_has_roles');
    }

    public function permissions()
    {
        return $this->morphToMany(Permission::class, 'model', 'model_has_permissions');
    }

    public function allPermissions()
    {
        $directPermissions = $this->permissions()->get();
        $rolePermissions = $this->roles()->get()->flatMap(fn($role) => $role->permissions()->get());
        return $directPermissions->merge($rolePermissions)->unique('id');
    }

    public function temporaryPermissions()
    {
        return $this->morphMany(TemporaryPermission::class, 'model');
    }

    public function activeTemporaryPermissions()
    {
        return $this->temporaryPermissions()->where('expires_at', '>', now());
    }

    public function assignRole(string $role, string $unit)
    {
        $role = Unit::where('name', $unit)
            ->first()->roles()
            ->where('name', $role)->first();

        if ($role) $this->roles()->attach($role->id);
    }

    public function hasPermissionTo(string $permission, string | null $unit = null)
    {
        $unit = $unit ? Unit::where('name', $unit)->first() : null;
        $permissions = $unit ? $this->allPermissions()->where('unit_id', $unit->id) : $this->allPermissions();
        return $permissions->contains('name', $permission);
    }

    public function assignTemporaryPermission(string $permission, string $unit, string $expiresAt, Report | Person | null $target = null)
    {
        if ($this->hasPermissionTo($permission, $unit))
            throw new Exception('El usuario ya cuenta con este permiso.');

        $permission = Unit::where('name', $unit)
            ->first()->permissions()
            ->where('name', $permission)->first();

        $tempPermission = new TemporaryPermission(['permission_id' => $permission->id, 'expires_at' => $expiresAt]);
        $tempPermission->permission()->associate($permission);
        if ($target) $tempPermission->target()->associate($target);

        $this->temporaryPermissions()->save($tempPermission);
    }

    public function hasTemporaryPermissionTo(string $permission, string $unit, Report | Person | null $target = null)
    {
        $unit = Unit::where('name', $unit)->first();
        $permissions = $this->activeTemporaryPermissions()
            ->whereHas('permission', fn($query) => $query->where('name', $permission)->where('unit_id', $unit->id));

        if ($target) $permissions->where('target_type', get_class($target))
            ->where('target_id', $target->id);

        return $permissions->exists();
    }

    public function canDo(string $permission, string $unit, Report | Person | null $target = null)
    {
        $hasPermissionForAllUnits = $this->hasPermissionTo($permission, 'central')
            || $this->hasTemporaryPermissionTo($permission, 'central');
        if ($hasPermissionForAllUnits) return true;
        else return $this->hasPermissionTo($permission, $unit)
            || $this->hasTemporaryPermissionTo($permission, $unit, $target);
    }

    public function canAccessResource(string $permission, Person | Report $resource)
    {
        return $resource->getUnits()->contains(fn($unit) => $this->canDo($permission, $unit, $resource));
    }

    public function hasAnyPermissionTo(string $permission)
    {
        return Unit::all()->some(fn($unit) => $this->canDo($permission, $unit->name));
    }

    public function hasPermissionToIn(string $permission)
    {
        $permissions = $this->allPermissions()->where('name', $permission);

        $temporaryPermissions = $this->activeTemporaryPermissions()->get()
            ->map(fn($tempPerm) => $tempPerm->permission)
            ->where('name', $permission)->whereNull('target_id');

        $allPermissions = $permissions->merge($temporaryPermissions);

        $units = $allPermissions->map(fn($perm) => $perm->unit->name)->unique();
        return $units->toArray();
    }

    public function hasAccessToResources(string $permission, string $class)
    {
        $temporaryPermissions = $this->activeTemporaryPermissions()->get()
            ->map(fn($tempPerm) => $tempPerm->permission)
            ->where('name', $permission)
            ->where('target_type', $class);

        $resources = $temporaryPermissions->map(fn($perm) => $perm->target->id);

        return $resources->toArray();
    }
}
