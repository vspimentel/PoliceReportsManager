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
