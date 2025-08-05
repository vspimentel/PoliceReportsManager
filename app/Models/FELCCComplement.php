<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FELCCComplement extends Model
{
    protected $table = 'felcc_complements';

    protected $fillable = [
        "nature",
        "division",
        "felcc_unit",
        "cause",
        "means",
        "instrument",
        "death_cause",
        "trafficking_purpose",
    ];

    public static function validate(array $data)
    {
        $rules = [
            'nature' => ['required', 'string', 'max:200'],
            'division' => ['nullable', 'string', 'max:100'],
            'felcc_unit' => ['nullable', 'string', 'max:100'],
            'cause' => ['nullable', 'string', 'max:200'],
            'means' => ['nullable', 'string', 'max:100'],
            'instrument' => ['nullable', 'string', 'max:100'],
            'death_cause' => ['nullable', 'string', 'max:200'],
            'trafficking_purpose' => ['nullable', 'string', 'max:200'],
            'people' => ['nullable', 'array'],
            'properties' => ['nullable', 'array'],
        ];

        $attributes = [
            'nature' => 'Naturaleza del caso',
            'division' => 'División',
            'felcc_unit' => 'Unidad Policial FELCC',
            'cause' => 'Causas',
            'means' => 'Medios utilizados',
            'instrument' => 'Instrumentos utilizados',
            'death_cause' => 'Causa de la muerte',
            'trafficking_purpose' => 'Fines de trata y tráfico',
            'people' => 'Personas',
            'properties' => 'Bienes',
        ];

        return validator($data, $rules, [], $attributes)->validate();
    }

    public static function validatePivot(array $data)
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

        return validator($data, $rules, [], $attributes)->validate();
    }

    public static function normalizeTemperance(string $temperance): string
    {
        $normalized = trim(strtoupper($temperance));

        if (preg_match('/\bSOBRIO(O|A)\b/i', $normalized)) {
            return 'SOBRIO';
        } elseif (preg_match('/\bEBRIO(O|A)\b/i', $normalized)) {
            return 'EBRIO';
        } else {
            return 'SOBRIO';
        }
    }

    public function report()
    {
        return $this->belongsTo(Report::class);
    }

    public function people()
    {
        return $this->belongsToMany(Person::class, 'felcc_complement_person', 'felcc_complement_id', 'person_id')->withPivot([
            "role",
            "temperance",
            "victim_relation",
            "legal_status",
            "alias",
            "modus_operandi",
        ]);
    }

    public function properties()
    {
        return $this->hasMany(FELCCProperty::class, 'felcc_complement_id', 'id');
    }
}
