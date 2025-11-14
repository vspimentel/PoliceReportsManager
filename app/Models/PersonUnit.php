<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PersonUnit extends Model
{
    use HasFactory;
    public $timestamps = false;

    public $incrementing = false;

    protected $primaryKey = ['person_id', 'unit'];

    protected $fillable = ['person_id', 'unit'];

    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    public static function addUnit(Person $person, string $unit)
    {
        $person->units()->firstOrCreate(['unit' => $unit]);
    }
}
