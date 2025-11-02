<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersonUnit extends Model
{
    //TODO: Test if it works
    //protected $fillable = ['person_id', 'unit'];

    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    public static function addUnit(Person $person, string $unit)
    {
        $person->units()->firstOrCreate(['unit' => $unit]);
    }
}
