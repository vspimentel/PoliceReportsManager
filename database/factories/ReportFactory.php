<?php

namespace Database\Factories;

use App\Models\FELCCComplement;
use App\Models\FELCVComplement;
use App\Models\Report;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ReportFactory extends Factory
{
    protected $model = Report::class;

    public function definition(): array
    {
        $reportUnit = fake()->randomElement(['felcc', 'felcv']);

        // Create appropriate complement based on report_unit
        if ($reportUnit === 'felcc') {
            $complement = FELCCComplement::factory()->create();
        } else {
            $complement = FELCVComplement::factory()->create();
        }

        return [
            'report_unit' => $reportUnit,
            'report_code' => fake()->unique()->numberBetween(10000, 99999),
            'register_datetime' => fake()->dateTimeBetween('-1 year', 'now'),
            'report_datetime' => fake()->dateTimeBetween('-1 year', 'now'),
            'event_datetime' => fake()->dateTimeBetween('-1 year', 'now'),
            'lng' => fake()->longitude(-69, -57),
            'lat' => fake()->latitude(-23, -9),
            'department' => fake()->randomElement(['La Paz', 'Cochabamba', 'Santa Cruz', 'Oruro', 'Potosí']),
            'province' => fake()->randomElement(['Murillo', 'Cercado', 'Andrés Ibáñez', 'Cercado', 'Tomás Frías']),
            'municipality' => fake()->randomElement(['La Paz', 'Cochabamba', 'Santa Cruz', 'Oruro', 'Potosí']),
            'area' => fake()->randomElement(['URBANA', 'RURAL']),
            'report_type' => fake()->randomElement(['QUERELLA', 'DENUNCIA VERBAL O ESCRITA', 'ACCIÓN DIRECTA']),
            'complement_type' => get_class($complement),
            'complement_id' => $complement->id,
            'user_id' => User::factory(),
            'deleted' => false,
        ];
    }
}
