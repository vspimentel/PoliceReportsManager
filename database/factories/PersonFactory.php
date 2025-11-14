<?php

namespace Database\Factories;

use App\Models\Person;
use Illuminate\Database\Eloquent\Factories\Factory;

class PersonFactory extends Factory
{
    protected $model = Person::class;

    public function definition(): array
    {
        $is_disabled = fake()->boolean(10);
        $disability = $is_disabled ? fake()->randomElement(['MOTRIZ', 'SENSORIAL', 'MENTAL', 'MULTIPLE']) : 'NINGUNA';
        return [
            'ci' => fake()->unique()->numerify('########'),
            'photo' => null,
            'name' => fake()->name(),
            'sex' => fake()->randomElement(['HOMBRE', 'MUJER']),
            'birthday' => fake()->date(),
            'nationality' => fake()->randomElement(['Boliviana', 'Peruana', 'Argentina', 'Brasileña', 'Chilena']),
            'civil_status' => fake()->randomElement(['SOLTERO', 'CASADO', 'VIUDO', 'DIVORCIADO']),
            'education' => fake()->randomElement(['PRIMARIA', 'SECUNDARIA', 'TÉCNICO', 'UNIVERSITARIO', 'POSTGRADO']),
            'occupation' => fake()->jobTitle(),
            'is_disabled' => $is_disabled,
            'disability' => $disability,
            'is_anonymous' => false,
            'is_military' => fake()->boolean(20),
            'grade' => null,
            'military_branch' => null,
            'military_unit' => null,
        ];
    }
}
