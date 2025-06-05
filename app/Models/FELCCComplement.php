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
            'division' => ['required', 'string', 'max:100'],
            'felcc_unit' => ['required', 'string', 'max:100'],
            'cause' => ['nullable', 'string', 'max:200'],
            'means' => ['nullable', 'string', 'max:100'],
            'instrument' => ['nullable', 'string', 'max:100'],
            'death_cause' => ['nullable', 'string', 'max:200'],
            'trafficking_purpose' => ['nullable', 'string', 'max:200'],
            'people' => ['nullable', 'array'],
        ];
        return validator($data, $rules)->validate();
    }

    public static function validatePivot(array $data)
    {
        $rules = [
            'role' => 'required|in:Víctima,Sindicado',
            'temperance' => 'required|string|max:15',
            'victim_relation' => 'nullable|string',
            'legal_status' => 'nullable|string|max:30',
            'alias' => 'nullable|string|max:100',
            'modus_operandi' => 'nullable|string|max:100',
        ];
        return validator($data, $rules)->validate();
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
}
