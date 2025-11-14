<?php

namespace Database\Factories;

use App\Models\FELCCComplement;
use Illuminate\Database\Eloquent\Factories\Factory;

class FELCCComplementFactory extends Factory
{
    protected $model = FELCCComplement::class;

    public function definition(): array
    {
        return [
            'nature' => fake()->randomElement(['ROBO', 'HURTO', 'HOMICIDIO', 'ESTAFA', 'TRÁFICO DE SUSTANCIAS CONTROLADAS']),
            'division' => fake()->randomElement(['HOMICIDIOS', 'ROBOS', 'DELITOS ECONÓMICOS', 'TRÁFICO', 'INVESTIGACIONES']),
            'felcc_unit' => fake()->randomElement(['FELCC LA PAZ', 'FELCC COCHABAMBA', 'FELCC SANTA CRUZ']),
            'cause' => fake()->optional()->randomElement(['ECONÓMICA', 'PASIONAL', 'VENGANZA']),
            'means' => fake()->optional()->randomElement(['ARMA DE FUEGO', 'ARMA BLANCA', 'OBJETO CONTUNDENTE']),
            'instrument' => fake()->optional()->randomElement(['PISTOLA', 'CUCHILLO', 'PALO']),
            'death_cause' => fake()->optional()->randomElement(['HERIDA DE BALA', 'HERIDA PUNZOCORTANTE', 'TRAUMATISMO']),
            'trafficking_purpose' => fake()->optional()->randomElement(['EXPLOTACIÓN SEXUAL', 'TRABAJO FORZOSO']),
        ];
    }
}
