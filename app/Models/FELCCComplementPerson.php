<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class FELCCComplementPerson extends Pivot
{
    protected $table = 'felcc_complement_person';

    public $timestamps = false;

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
            'role' => 'rol',
            'temperance' => 'temperancia',
            'victim_relation' => 'relación con la víctima',
            'legal_status' => 'situación jurídica',
            'alias' => 'alias',
            'modus_operandi' => 'modus operandi',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public static function normalizeTemperance(?string $temperance): string
    {
        if (!$temperance) return 'SOBRIO';

        $normalized = trim(strtoupper($temperance));

        if (preg_match('/\bSOBRIO(O|A)\b/i', $normalized)) {
            return 'SOBRIO';
        } elseif (preg_match('/\bEBRIO(O|A)\b/i', $normalized)) {
            return 'EBRIO';
        } else {
            return 'SOBRIO';
        }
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
