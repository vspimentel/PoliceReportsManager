<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;

class User extends Authenticatable
{
    use HasFactory;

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

    private static function validatePermissions($attribute, $value, $fail, $data)
    {
        $rolePermissions = Role::where('name', $data['role'])
            ->first()->permissions()->get()
            ->map(function ($p) {
                [$module, $action] = explode('.', $p->name);
                return "{$p->unit->name}-{$module}-{$action}";
            })->toArray();

        $directPermissions = array_map(fn($p) => "{$p['unit']}-{$p['module']}-{$p['action']}", $value);

        $permissions = array_merge($directPermissions, $rolePermissions);

        if (count($permissions) !== count(array_unique($permissions))) {
            $fail('No se pueden asignar permisos duplicados.');
        }
    }

    public static function validate(array $data, bool $update = false)
    {
        $rules = [
            'email' => 'string|max:200|unique:users,email' . ($update ? ",{$data['id']}" : ''),
            'name' => 'required|string|max:200',
            'photo' => 'nullable|array|max:200',
            'phone' => 'required|string|max:20',
            'ci' => 'required|string|max:20|regex:/^\d{7,8}(-[A-Z]{2})?$/|unique:users,ci' . ($update ? ",{$data['id']}" : ''),
            'rank' => 'required|string|max:20',
            'role' => 'required|string|exists:roles,name',
            'unit' => 'required|string|exists:units,name',
            'permissions' => ['nullable', 'array', fn($attribute, $value, $fail) => self::validatePermissions($attribute, $value, $fail, $data)],
        ];

        $attributes = [
            'email' => 'correo electrónico',
            'name' => 'nombres y apellidos',
            'photo' => 'foto',
            'phone' => 'número de teléfono',
            'ci' => 'CI/Pasaporte',
            'rank' => 'grado',
            'role' => 'rol',
            'unit' => 'unidad',
            'permissions' => 'permisos',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public static function validatePassword(array $data)
    {
        $rules = [
            'password' => ['required', isset($data['password_confirmation']) ? 'confirmed' : '', Password::min(8)->letters()->numbers()->symbols()],
        ];

        $attributes = [
            'password' => 'contraseña',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    public function logs()
    {
        return $this->hasMany(Log::class)->orderBy('created_at', 'desc');
    }

    public function roles()
    {
        return $this->morphToMany(Role::class, 'model', 'model_has_roles')->withPivot('granted_at');
    }

    public function permissions()
    {
        return $this->morphToMany(Permission::class, 'model', 'model_has_permissions')->withPivot('granted_at');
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
        if (Auth::check() && !Auth::user()->canDo('users.create', $unit))
            throw new Exception('El usuario no tiene permiso para asignar roles de esta unidad.');

        $role = Unit::where('name', $unit)
            ->first()->roles()
            ->where('name', $role)->first();

        if ($role) $this->roles()->attach($role->id);
    }

    public function assignPermission(string $permission, string $unit)
    {
        if (Auth::check() && !Auth::user()->canDo('users.create', $unit))
            throw new Exception('El usuario no tiene permiso para asignar permisos de esta unidad.');

        $permission = Unit::where('name', $unit)
            ->first()->permissions()
            ->where('name', $permission)->first();

        if ($permission) $this->permissions()->attach($permission->id);
    }

    public function hasPermissionTo(string $permission, string | null $unit = null)
    {
        $unit = $unit ? Unit::where('name', $unit)->first() : null;
        $permissions = $unit ? $this->allPermissions()->where('unit_id', $unit->id) : $this->allPermissions();
        return $permissions->contains('name', $permission);
    }

    public function assignTemporaryPermission(string $permission, string $unit, string $expiresAt, Report | Person | User | null $target = null)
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

    public function hasTemporaryPermissionTo(string $permission, string $unit, Report | Person | User | null $target = null)
    {
        $unit = Unit::where('name', $unit)->first();
        $permissions = $this->activeTemporaryPermissions()
            ->whereHas('permission', fn($query) => $query->where('name', $permission)->where('unit_id', $unit->id));

        if ($target) $permissions->where('target_type', get_class($target))
            ->where('target_id', $target->id);

        return $permissions->exists();
    }

    public function canDo(string $permission, string $unit, Report | Person | User | null $target = null)
    {
        $hasPermissionForAllUnits = $this->hasPermissionTo($permission, 'central')
            || $this->hasTemporaryPermissionTo($permission, 'central');
        if ($hasPermissionForAllUnits) return true;
        else return $this->hasPermissionTo($permission, $unit)
            || $this->hasTemporaryPermissionTo($permission, $unit, $target);
    }

    public function canAccessResource(string $permission, Person | Report | User $resource)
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

        $temporaryPermissions = $this->activeTemporaryPermissions()->whereNull('target_id')->get()
            ->map(fn($tempPerm) => $tempPerm->permission)
            ->where('name', $permission);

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

    public function getUnits()
    {
        return collect([$this->roles()->first()->unit]);
    }
}
