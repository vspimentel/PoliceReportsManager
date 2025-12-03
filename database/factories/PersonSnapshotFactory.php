<?php

namespace Database\Factories;

use App\Models\PersonSnapshot;
use App\Models\Person;
use Illuminate\Database\Eloquent\Factories\Factory;

class PersonSnapshotFactory extends Factory
{
    protected $model = PersonSnapshot::class;

    public function definition(): array
    {
        return [
            'complement_person_type' => 'App\\Models\\FELCVComplementPerson',
            'complement_person_id' => 1,
            'ci' => fake()->numerify('########'),
            'photo' => null,
            'name' => fake()->name(),
            'sex' => fake()->randomElement(['HOMBRE', 'MUJER']),
            'birthday' => fake()->date(),
            'nationality' => fake()->randomElement(['Boliviana', 'Peruana', 'Argentina', 'Brasileña', 'Chilena']),
            'civil_status' => fake()->randomElement(['SOLTERO', 'CASADO', 'VIUDO', 'DIVORCIADO']),
            'education' => fake()->randomElement(['PRIMARIA', 'SECUNDARIA', 'TÉCNICO', 'UNIVERSITARIO', 'POSTGRADO']),
            'occupation' => fake()->jobTitle(),
            'is_disabled' => fake()->boolean(10),
            'disability' => 'NINGUNA',
            'is_anonymous' => false,
            'is_military' => fake()->boolean(20),
            'grade' => null,
            'military_branch' => null,
            'military_unit' => null,
            'number' => 1,
        ];
    }
}
