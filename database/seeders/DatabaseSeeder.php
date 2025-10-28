<?php

namespace Database\Seeders;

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
            'status' => true,
            'last_login' => now(),
        ]);

        $user->assignRole('Administrador', 'central');

        $user = User::create([
            'name' => 'Operador',
            'email' => 'operador.felcc@gmail.com',
            'password' => bcrypt('12345678'),
            'photo' => null,
            'phone' => '75432812',
            'ci' => '13721138',
            'rank' => 'Sgt.',
            'status' => true,
            'last_login' => now(),
        ]);

        $user->assignRole('Operador', 'felcc');
        $user->assignTemporaryPermission('statistics.view', 'felcc', now()->addDays(1));

        $user = User::create([
            'name' => 'Operador',
            'email' => 'operador.felcv@gmail.com',
            'password' => bcrypt('12345678'),
            'photo' => null,
            'phone' => '75432812',
            'ci' => '13721139',
            'rank' => 'Sgt.',
            'status' => true,
            'last_login' => now(),
        ]);

        $user->assignRole('Operador', 'felcv');
        //$user->assignTemporaryPermission('reports.view', 'felcc', now()->addDays(1));
    }
}
