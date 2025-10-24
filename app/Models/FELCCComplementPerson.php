<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class FELCCComplementPerson extends Pivot
{
    protected $table = 'felcc_complement_person';

    protected $fillable = [
        'felcc_complement_id',
        'person_id',
        'role',
        'temperance',
        'victim_relation',
        'legal_status',
        'alias',
        'modus_operandi',
    ];

    public const attributes = [
        'id',
        'role',
        'temperance',
        'victim_relation',
        'legal_status',
        'alias',
        'modus_operandi',
    ];

    public static function validate(array $data)
    {
        $rules = [
            'role' => 'required|in:VICTIMA,SINDICADO',
            'temperance' => 'nullable|in:SOBRIO,EBRIO',
            'victim_relation' => 'nullable|string',
            'legal_status' => 'nullable|string|max:30',
            'alias' => 'nullable|string|max:100',
            'modus_operandi' => 'nullable|string|max:100',
        ];

        $attributes = [
            'role' => 'Rol',
            'temperance' => 'Temperancia',
            'victim_relation' => 'Relación con la víctima',
            'legal_status' => 'Situación jurídica',
            'alias' => 'Alias',
            'modus_operandi' => 'Modus operandi',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    protected static function booted()
    {
        static::created(function ($pivot) {
            $pivot->person->units()->firstOrCreate(['unit' => 'felcc']);
        });
    }

    public function snapshot()
    {
        return $this->morphOne(PersonSnapshot::class, 'complement_person');
    }

    public function felccComplement()
    {
        return $this->belongsTo(FELCCComplement::class, 'felcc_complement_id');
    }

    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
