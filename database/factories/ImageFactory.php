<?php

namespace Database\Factories;

use App\Models\Image;
use App\Models\Report;
use Illuminate\Database\Eloquent\Factories\Factory;

class ImageFactory extends Factory
{
    protected $model = Image::class;

    public function definition(): array
    {
        return [
            'report_id' => Report::factory(),
            'filename' => fake()->slug() . '.jpg',
            'width' => fake()->numberBetween(800, 1920),
            'height' => fake()->numberBetween(600, 1080),
        ];
    }
}
