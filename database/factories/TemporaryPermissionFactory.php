<?php

namespace Database\Factories;

use App\Models\TemporaryPermission;
use App\Models\User;
use App\Models\Permission;
use Illuminate\Database\Eloquent\Factories\Factory;

class TemporaryPermissionFactory extends Factory
{
    protected $model = TemporaryPermission::class;

    public function definition(): array
    {
        return [
            'permission_id' => Permission::factory(),
            'model_type' => User::class,
            'model_id' => User::factory(),
            'target_type' => null,
            'target_id' => null,
            'granted_at' => now(),
            'expires_at' => fake()->dateTimeBetween('now', '+1 month'),
        ];
    }
}
