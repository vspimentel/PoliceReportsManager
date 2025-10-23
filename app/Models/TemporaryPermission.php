<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Permission\Models\Permission;

class TemporaryPermission extends Model
{
    protected $fillable = [
        'granted_at',
        'expires_at',
    ];

    protected $casts = [
        'granted_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    public function permission()
    {
        return $this->belongsTo(Permission::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    public function model()
    {
        return $this->morphTo('model');
    }

    public function target()
    {
        return $this->morphTo('target');
    }
}
