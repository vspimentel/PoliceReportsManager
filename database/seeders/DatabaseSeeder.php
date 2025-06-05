<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        User::create([
            'name' => 'Administrador',
            'email' => 'admin@gmail.com',
            'password' => bcrypt('12345678'),
            'photo' => null,
            'phone' => '75432812',
            'ci' => '13721137',
            'rank' => 'Mayor',
            'unit' => 'Central',
            'status' => true,
            'last_login' => now(),
        ]);
    }
}
