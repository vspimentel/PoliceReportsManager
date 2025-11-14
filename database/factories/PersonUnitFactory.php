<?php

namespace Database\Factories;

use App\Models\PersonUnit;
use App\Models\Person;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

class PersonUnitFactory extends Factory
{
    protected $model = PersonUnit::class;

    public function definition(): array
    {
        return [
            'person_id' => Person::factory(),
            'unit' => Unit::factory()->create()->name,
        ];
    }
}
