<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('password'),
            'ci' => fake()->unique()->numerify('########'),
            'phone' => fake()->numerify('7#######'),
            'rank' => fake()->randomElement(['Sgt.', 'Tte.', 'Cap.', 'My.', 'Cnel.']),
            'status' => true,
            'remember_token' => Str::random(10),
        ];
    }
}
