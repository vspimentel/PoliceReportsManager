<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Image extends Model
{
    protected $fillable = ["report_id", "filename"];

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
