<?php

namespace Database\Factories;

use App\Models\Permission;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

class PermissionFactory extends Factory
{
    protected $model = Permission::class;

    public function definition(): array
    {
        return [
            'unit_id' => Unit::factory(),
            'name' => fake()->unique()->randomElement([
                'people.view',
                'people.create',
                'people.update',
                'people.delete',
                'reports.view',
                'reports.create',
                'reports.update',
                'reports.delete',
                'users.view',
                'users.create',
                'users.update',
                'users.delete',
                'statistics.view'
            ]),
        ];
    }
}
