<?php

namespace Tests\Feature\API;

use App\Models\FELCCComplement;
use App\Models\Permission;
use App\Models\Report;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ReportsAPITest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unit = Unit::factory()->create(['name' => 'felcc']);
        $this->user = User::factory()->create();

        $permission = Permission::create([
            'name' => 'reports.view',
            'unit_id' => $this->unit->id
        ]);
        $role = Role::factory()->create([
            'unit_id' => $this->unit->id
        ]);
        $this->user->permissions()->attach($permission->id);
        $this->user->roles()->attach($role->id, ['granted_at' => now()]);
    }

    #[Test]
    public function can_search_reports_via_api()
    {
        $report = Report::factory()->create([
            'report_code' => 'ABC123',
            'report_unit' => 'felcc',
            'department' => 'La Paz'
        ]);
        $complement = FELCCComplement::factory()->create();
        $report->complement()->associate($complement);
        $report->save();

        $params = [
            'prompt' => 'abc',
            'fields' => ['id', 'report_code', 'report_unit'],
            'search' => ['report_code'],
            'unit' => 'felcc'
        ];

        $response = $this->actingAs($this->user)->getJson('/api/reports?' . http_build_query($params));

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['id', 'report_code', 'report_unit']
            ]);
    }

    #[Test]
    public function can_filter_reports_by_unit()
    {
        $report1 = Report::factory()->create([
            'report_code' => 'LP001',
            'report_unit' => 'felcc',
            'department' => 'La Paz'
        ]);

        $complement1 = FELCCComplement::factory()->create();
        $report1->complement()->associate($complement1);
        $report1->save();

        $params = [
            'prompt' => 'lp',
            'fields' => ['id', 'report_code'],
            'search' => ['report_code'],
            'unit' => 'felcc'
        ];

        $response = $this->actingAs($this->user)->getJson('/api/reports?' . http_build_query($params));

        $response->assertStatus(200);
    }

    #[Test]
    public function guests_cannot_access_reports_api()
    {
        $response = $this->getJson('/api/reports');

        $response->assertStatus(401);
    }
}
