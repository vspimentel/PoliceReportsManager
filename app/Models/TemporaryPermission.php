<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TemporaryPermission extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'granted_at',
        'expires_at',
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
