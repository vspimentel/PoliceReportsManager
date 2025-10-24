<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class FELCVComplementPerson extends Pivot
{
    protected $table = 'felcv_complement_person';

    protected $fillable = [
        'felcv_complement_id',
        'person_id',
        'role',
        'temperance',
        'victim_relation',
        'days_off',
        'legal_status',
        'protection_given',
        'cause',
        'instrument',
    ];

    public const attributes = [
        'id',
        'role',
        'temperance',
        'victim_relation',
        'days_off',
        'legal_status',
        'protection_given',
        'cause',
        'instrument',
    ];

    public static function validate(array $data)
    {
        $rules = [
            'role' => 'required|in:VICTIMA,SINDICADO',
            'temperance' => 'required|in:SOBRIO,EBRIO',
            'days_off' => 'nullable|string|max:30',
            'victim_relation' => 'nullable|string',
            'legal_status' => 'nullable|string|max:50',
            'protection_given' => 'boolean',
            'cause' => 'nullable|string|max:50',
            'instrument' => 'nullable|string|max:50',
        ];

        $attributes = [
            'role' => 'Rol',
            'temperance' => 'Temperancia',
            'days_off' => 'Días de impedimento',
            'victim_relation' => 'Relación con la víctima',
            'legal_status' => 'Situación jurídica',
            'protection_given' => 'Protección otorgada',
            'cause' => 'Causa',
            'instrument' => 'Instrumento',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    protected static function booted()
    {
        static::created(function ($pivot) {
            $pivot->person->units()->firstOrCreate(['unit' => 'felcv']);
        });
    }

    public function snapshot()
    {
        return $this->morphOne(PersonSnapshot::class, 'complement_person');
    }

    public function felcvComplement()
    {
        return $this->belongsTo(FELCVComplement::class, 'felcv_complement_id');
    }

    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
