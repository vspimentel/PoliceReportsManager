<?php

namespace Database\Factories;

use App\Models\FELCVComplement;
use Illuminate\Database\Eloquent\Factories\Factory;

class FELCVComplementFactory extends Factory
{
    protected $model = FELCVComplement::class;

    public function definition(): array
    {
        return [
            'nature' => fake()->randomElement(['VIOLENCIA FAMILIAR', 'VIOLENCIA DE GÉNERO', 'FEMINICIDIO', 'ABUSO SEXUAL']),
            'division' => fake()->randomElement(['ATENCIÓN A VÍCTIMAS', 'INVESTIGACIÓN DE CASOS', 'PREVENCIÓN']),
            'felcv_unit' => fake()->randomElement(['FELCV LA PAZ', 'FELCV COCHABAMBA', 'FELCV SANTA CRUZ']),
            'aggression_type' => fake()->optional()->randomElement(['FÍSICA', 'PSICOLÓGICA', 'SEXUAL', 'ECONÓMICA']),
            'violence_type' => fake()->optional()->randomElement(['INTRAFAMILIAR', 'PAREJA', 'INSTITUCIONAL']),
            'minors_situation' => fake()->optional()->randomElement(['PRESENTE EN EL HECHO', 'VÍCTIMA DIRECTA', 'NO APLICA']),
            'teenage_pregnancy' => fake()->boolean(),
        ];
    }
}
