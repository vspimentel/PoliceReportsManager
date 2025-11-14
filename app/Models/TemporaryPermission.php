<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TemporaryPermission extends Model
{
    use HasFactory;
    public $timestamps = false;

    protected $fillable = [
        'permission_id',
        'granted_at',
        'expires_at',
    ];

    private static function validateTarget($attribute, $value, $fail, $data)
    {
        $module = $data['module'];

        if ($data['scope'] !== 'specific') return;

        $exists = match ($module) {
            'users' => User::query()->where('id', $value)->exists(),
            'reports' => Report::query()->where('id', $value)->exists(),
            'people' => Person::query()->where('id', $value)->exists(),
            default => false,
        };

        if (!$exists) $fail("Seleccione un recurso válido");
    }

    public static function validate(array $data)
    {
        $rules = [
            'unit' => 'required|string|exists:units,name',
            'module' => 'required|string|in:reports,people,statistics,users',
            'action' => 'required|string|in:view,create,update,delete',
            'time' => 'required|string',
            'scope' => 'required|string|in:all,specific',
            'target' => [($data['scope'] === 'specific' ? 'required' : 'nullable'), 'integer', fn($attribute, $value, $fail) => self::validateTarget($attribute, $value, $fail, $data)],
        ];

        $attributes = [
            'unit' => 'unidad',
            'module' => 'módulo',
            'action' => 'acción',
            'time' => 'duración',
            'scope' => 'alcance',
            'target' => 'recurso',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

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
