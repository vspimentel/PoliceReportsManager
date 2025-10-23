<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run()
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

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

        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission]);
        }

        $units = Unit::all();

        foreach ($units as $unit) {

            $operator = Role::create([
                'name' => 'Operador',
                'unit_id' => $unit->id,
            ]);
            $operator->givePermissionTo([
                'reports.view',
                'people.view',
            ]);

            $oficial = Role::create([
                'name' => 'Oficial',
                'unit_id' => $unit->id,
            ]);
            $oficial->givePermissionTo([
                'reports.view',
                'reports.create',
                'reports.edit',
                'reports.delete',
                'people.view',
                'people.create',
                'people.edit',
            ]);

            $commander = Role::create([
                'name' => 'Comandante',
                'unit_id' => $unit->id,
            ]);
            $commander->givePermissionTo([
                'reports.view',
                'people.view',
                'statistics.view',
                'users.view',
            ]);

            $admin = Role::create([
                'name' => 'Administrador',
                'unit_id' => $unit->id,
            ]);
            $admin->givePermissionTo(Permission::all());
        }
    }
}
