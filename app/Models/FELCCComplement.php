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
}
