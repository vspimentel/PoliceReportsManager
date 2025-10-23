<?php

namespace Database\Seeders;

use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);

        $user = User::create([
            'name' => 'Vito Pimentel',
            'email' => 'vito.santiago.pimentel@gmail.com',
            'password' => bcrypt('12345678'),
            'photo' => null,
            'phone' => '75432812',
            'ci' => '13721137',
            'rank' => 'Univ.',
            'unit' => 'central',
            'status' => true,
            'last_login' => now(),
        ]);

        $user->assignUnitRole('Operador', 'felcc');
        $user->assignTemporaryPermission('statistics.view', 'central', now()->addDays(1));
    }
}
