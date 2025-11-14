<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'unit_id',
    ];

    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'role_has_permissions')->withPivot('granted_at');
    }

    public function model()
    {
        return $this->morphTo('model');
    }

    public function temporaryPermissions()
    {
        return $this->hasMany(TemporaryPermission::class);
    }
}
