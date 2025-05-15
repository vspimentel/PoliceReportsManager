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

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
