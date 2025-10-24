<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run()
    {
        $permissions = [
            'reports.view',
            'reports.create',
            'reports.edit',
            'reports.delete',

            'people.view',
            'people.create',
            'people.edit',

            'statistics.view',

            'users.view',
            'users.create',
            'users.edit',
        ];

        $units = [
            'felcc',
            'felcv',
            'transit',
            'contravention',
            'interpol',
            'pofoma',
            'diprove',
            'firefighters',
            'central'
        ];

        foreach ($units as $unit) {
            Unit::create(['name' => $unit]);
        }

        $units = Unit::all();

        foreach ($units as $unit) {

            foreach ($permissions as $permission) {
                $unit->permissions()->create(['name' => $permission]);
            }

            $operator = $unit->roles()->create([
                'name' => 'Operador',
            ]);
            $operator->givePermissionTo([
                'reports.view',
                'people.view',
            ], $unit->name);

            $oficial = $unit->roles()->create([
                'name' => 'Oficial',
            ]);
            $oficial->givePermissionTo([
                'reports.view',
                'reports.create',
                'reports.edit',
                'reports.delete',
                'people.view',
                'people.create',
                'people.edit',
            ], $unit->name);

            $commander = $unit->roles()->create([
                'name' => 'Comandante',
            ]);
            $commander->givePermissionTo([
                'reports.view',
                'people.view',
                'statistics.view',
                'users.view',
            ], $unit->name);

            $admin = $unit->roles()->create([
                'name' => 'Administrador',
            ]);
            $admin->givePermissionTo(
                Permission::all()->unique('name')->pluck('name')->toArray(),
                $unit->name
            );

            $unit->roles()->create([
                'name' => 'Personalizado',
            ]);
        }
    }
}
