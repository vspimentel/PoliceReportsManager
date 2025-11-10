<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Image extends Model
{
    protected $fillable = [
        "report_id",
        "filename",
        "width",
        "height",
        "created_at",
        "updated_at"
    ];

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
