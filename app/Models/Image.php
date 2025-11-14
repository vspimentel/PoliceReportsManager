<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Image extends Model
{
    use HasFactory;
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
