<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'unit_id',
    ];

    public function unit()
    {
        return $this->belongsTo(Unit::class, 'unit_id');
    }

    public function permissions()
    {
        return $this->belongsToMany(Permission::class, 'role_has_permissions')->withPivot('granted_at');
    }

    public function givePermissionTo(array $permissions, string $unit)
    {
        foreach ($permissions as $name) {
            $permission = Unit::where('name', $unit)
                ->first()->permissions()
                ->where('name', $name)->first();

            if ($permission) $this->permissions()->attach($permission->id);
        }
    }
}
