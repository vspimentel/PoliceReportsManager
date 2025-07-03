<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FELCVComplement extends Model
{
    protected $table = 'felcv_complements';

    protected $fillable = [
        'nature',
        'aggression_type',
        'violence_type',
        'division',
        'felcv_unit',
        'minors_situation',
        'teenage_pregnancy',
    ];

    public static function validate(array $data)
    {
        $rules = [
            'nature' => ['required', 'string', 'max:200'],
            'division' => ['required', 'string', 'max:100'],
            'felcv_unit' => ['required', 'string', 'max:100'],
            'aggression_type' => ['nullable', 'string', 'max:50'],
            'violence_type' => ['nullable', 'string', 'max:50'],
            'minors_situation' => ['nullable', 'string', 'max:100'],
            'teenage_pregnancy' => ['boolean'],
            'people' => ['nullable', 'array'],
        ];

        $attributes = [
            'nature' => 'Naturaleza del caso',
            'division' => 'División',
            'felcv_unit' => 'Unidad Policial FELCV',
            'aggression_type' => 'Tipo de agresión',
            'violence_type' => 'Tipo de violencia',
            'minors_situation' => 'Situación de menores',
            'teenage_pregnancy' => 'Embarazo adolescente',
            'people' => 'Personas',
        ];

        return validator($data, $rules, [], $attributes)->validate();
    }

    public static function validatePivot(array $data)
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

        return validator($data, $rules, [], $attributes)->validate();
    }

    public function people()
    {
        return $this->belongsToMany(Person::class, 'felcv_complement_person', 'felcv_complement_id', 'person_id')->withPivot([
            "role",
            "temperance",
            "victim_relation",
            "days_off",
            "legal_status",
            "protection_given",
            "cause",
            "instrument",
        ]);
    }

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
