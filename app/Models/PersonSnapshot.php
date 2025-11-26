<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PersonSnapshot extends Model
{
    use HasFactory;
    protected $fillable = [
        "number",
        "ci",
        "name",
        "sex",
        "photo",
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

    public function complementPerson()
    {
        return $this->morphTo('complement_person');
    }
}
