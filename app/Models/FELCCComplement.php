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
