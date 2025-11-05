<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class FELCVComplementPerson extends Pivot
{
    protected $table = 'felcv_complement_person';

    public $timestamps = false;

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
            'role' => 'rol',
            'temperance' => 'temperancia',
            'days_off' => 'días de impedimento',
            'victim_relation' => 'relación con la víctima',
            'legal_status' => 'situación jurídica',
            'protection_given' => 'protección otorgada',
            'cause' => 'causa',
            'instrument' => 'instrumento',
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

    public function felcvComplement()
    {
        return $this->belongsTo(FELCVComplement::class, 'felcv_complement_id');
    }

    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
