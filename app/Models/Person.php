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
