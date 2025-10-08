<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersonSnapshot extends Model
{
    protected $fillable = [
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
