<?php

namespace Tests\Unit\Models;

use App\Models\Role;
use App\Models\Permission;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class RoleTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_belongs_to_unit()
    {
        $unit = Unit::factory()->create();
        $role = Role::factory()->create(['unit_id' => $unit->id]);

        $this->assertInstanceOf(Unit::class, $role->unit);
        $this->assertEquals($unit->id, $role->unit->id);
    }

    #[Test]
    public function it_has_many_permissions()
    {
        $unit = Unit::factory()->create();
        $role = Role::factory()->create(['unit_id' => $unit->id]);

        $permission1 = Permission::factory()->create(['unit_id' => $unit->id]);
        $permission2 = Permission::factory()->create(['unit_id' => $unit->id]);

        $role->permissions()->attach([$permission1->id, $permission2->id]);

        $this->assertCount(2, $role->permissions);
    }

    #[Test]
    public function it_can_give_permission_to_role()
    {
        $unit = Unit::factory()->create(['name' => 'felcc']);
        $role = Role::factory()->create(['unit_id' => $unit->id]);

        $permission1 = Permission::factory()->create(['name' => 'reports.view', 'unit_id' => $unit->id]);
        $permission2 = Permission::factory()->create(['name' => 'reports.create', 'unit_id' => $unit->id]);

        $role->givePermissionTo(['reports.view', 'reports.create'], 'felcc');

        $this->assertTrue($role->permissions->contains('id', $permission1->id));
        $this->assertTrue($role->permissions->contains('id', $permission2->id));
    }

    #[Test]
    public function it_stores_granted_at_timestamp()
    {
        $unit = Unit::factory()->create();
        $role = Role::factory()->create(['unit_id' => $unit->id]);
        $permission = Permission::factory()->create(['unit_id' => $unit->id]);

        $role->permissions()->attach($permission->id, ['granted_at' => now()]);

        $this->assertNotNull($role->permissions->first()->pivot->granted_at);
    }
}
