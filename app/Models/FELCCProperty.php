<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FELCCProperty extends Model
{
    protected $table = 'felcc_properties';

    protected $fillable = [
        'felcc_complement_id',
        'type',
        'value',
        'description',
        'plate',
        'car_type',
        'currency',
    ];

    public static function validate(array $data)
    {
        $rules = [
            'felcc_complement_id' => ['required', 'integer', 'exists:felcc_complements,id'],
            'type' => ['required', 'in:VEHÍCULOS,INMUEBLES,DIVISAS,OTROS'],
            'value' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:100'],
            'plate' => ['nullable', 'string', 'max:20'],
            'car_type' => ['nullable', 'string', 'max:50'],
            'currency' => ['nullable', 'string', 'max:50'],
        ];

        $attributes = [
            'felcc_complement_id' => 'Complemento FELCC',
            'type' => 'Tipo',
            'value' => 'Valor',
            'description' => 'Descripción',
            'plate' => 'Placa',
            'car_type' => 'Tipo de vehículo',
            'currency' => 'Moneda',
        ];

        return validator($data, $rules, [], $attributes)->validate();
    }

    public function complement()
    {
        return $this->belongsTo(FELCCComplement::class, 'felcc_complement_id');
    }
}
