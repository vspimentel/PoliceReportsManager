<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Person extends Model
{
    protected $fillable = [
        "ci",
        "photo",
        "name",
        "sex",
        "birthday",
        "nationality",
        "civil_status",
        "education",
        "occupation",
        "is_disabled",
        "disability",
        "is_anonymous",
        "is_military",
        "grade",
        "military_branch",
        "military_unit",
    ];

    public static function validate(array $data)
    {
        $rules = [
            'ci' => 'nullable|string|max:20|unique:people,ci',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg',
            'name' => 'nullable|string|max:150',
            'sex' => 'required|in:HOMBRE,MUJER',
            'birthday' => 'nullable|date',
            'nationality' => 'nullable|string|max:50',
            'civil_status' => 'required|in:SOLTERO,CASADO,VIUDO,DIVORCIADO',
            'education' => 'nullable|string|max:50',
            'occupation' => 'nullable|string|max:50',
            'is_disabled' => 'boolean',
            'disability' => 'required|string|max:50',
            'is_anonymous' => 'boolean',
            'is_military' => 'boolean',
            'grade' => 'nullable|string|max:100',
            'military_branch' => 'nullable|in:EJÉRCITO,FUERZA AÉREA,ARMADA BOLIVIANA,POLICÍA BOLIVIANA',
            'military_unit' => 'nullable|string|max:100',
        ];
        return validator($data, $rules)->validate();
    }

    public function felcvComplements()
    {
        return $this->belongsToMany(FELCVComplement::class, 'felcv_complement_person', 'person_id', 'felcv_complement_id')->withPivot([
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

    public function felccComplements()
    {
        return $this->belongsToMany(FELCCComplement::class, 'felcc_complement_person', 'person_id', 'felcc_complement_id')->withPivot([
            "role",
            "temperance",
            "victim_relation",
            "legal_status",
            "alias",
            "modus_operandi",
        ]);
    }

    public function complements()
    {
        $reports = $this->felcvComplements
            ->merge($this->felccComplements);
        return $reports;
    }
}
