<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FELCVComplement extends Model
{
    use HasFactory;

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

    public static function validate(array $data)
    {
        $rules = [
            'nature' => 'required|string|max:200',
            'division' => 'nullable|string|max:100',
            'felcv_unit' => 'nullable|string|max:100',
            'aggression_type' => 'nullable|string|max:50',
            'violence_type' => 'nullable|string|max:50',
            'minors_situation' => 'nullable|string|max:100',
            'teenage_pregnancy' => 'boolean',
            'people' => 'nullable|array',
        ];

        $attributes = [
            'nature' => 'naturaleza del caso',
            'division' => 'división',
            'felcv_unit' => 'unidad policial felcv',
            'aggression_type' => 'tipo de agresión',
            'violence_type' => 'tipo de violencia',
            'minors_situation' => 'situación de menores',
            'teenage_pregnancy' => 'embarazo adolescente',
            'people' => 'personas',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public function people()
    {
        return $this->belongsToMany(Person::class, 'felcv_complement_person', 'felcv_complement_id', 'person_id')
            ->using(FELCVComplementPerson::class)->withPivot(FELCVComplementPerson::attributes);
    }

    public function report()
    {
        return $this->morphOne(Report::class, 'complement');
    }
}
