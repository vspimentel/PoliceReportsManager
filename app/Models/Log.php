<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Log extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'action',
        'description',
    ];

    protected static function boot()
    {
        parent::boot();
        static::updating(fn($model) => false);
        static::deleting(fn($model) => false);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
