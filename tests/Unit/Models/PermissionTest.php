<?php

namespace Tests\Unit\Models;

use App\Models\Permission;
use App\Models\Role;
use App\Models\Unit;
use App\Models\TemporaryPermission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PermissionTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_belongs_to_unit()
    {
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $this->assertInstanceOf(Unit::class, $permission->unit);
        $this->assertEquals($unit->id, $permission->unit->id);
    }

    #[Test]
    public function it_belongs_to_many_roles()
    {
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $role1 = Role::factory()->create(['unit_id' => $unit->id]);
        $role2 = Role::factory()->create(['unit_id' => $unit->id]);

        $permission->roles()->attach([$role1->id, $role2->id]);

        $this->assertCount(2, $permission->roles);
    }

    #[Test]
    public function it_has_many_temporary_permissions()
    {
        $unit = Unit::factory()->create();
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        TemporaryPermission::factory()->count(3)->create(['permission_id' => $permission->id]);

        $this->assertCount(3, $permission->temporaryPermissions);
    }

    #[Test]
    public function it_can_be_created_with_name()
    {
        $unit = Unit::factory()->create();
        Permission::create([
            'name' => 'users.delete',
            'unit_id' => $unit->id
        ]);

        $this->assertDatabaseHas('permissions', [
            'name' => 'users.delete',
            'unit_id' => $unit->id
        ]);
    }
}
