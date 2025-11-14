<?php

namespace Tests\Unit\Models;

use App\Models\Unit;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class UnitTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_can_be_created()
    {
        $unit = Unit::create(['name' => 'felcv']);

        $this->assertDatabaseHas('units', ['name' => 'felcv']);
    }

    #[Test]
    public function it_has_many_roles()
    {
        $unit = Unit::factory()->create();
        Role::factory()->count(3)->create(['unit_id' => $unit->id]);

        $this->assertCount(3, $unit->roles);
    }

    #[Test]
    public function it_has_many_permissions()
    {
        $unit = Unit::factory()->create();
        Permission::factory()->count(5)->create(['unit_id' => $unit->id]);

        $this->assertCount(5, $unit->permissions);
    }
}
