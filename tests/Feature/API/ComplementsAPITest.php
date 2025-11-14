<?php

namespace Tests\Feature\API;

use App\Models\FELCCComplement;
use App\Models\FELCVComplement;
use App\Models\Permission;
use App\Models\Report;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ComplementsAPITest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Unit $felccUnit;
    protected Unit $felcvUnit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->felccUnit = Unit::factory()->create(['name' => 'felcc']);
        $this->felcvUnit = Unit::factory()->create(['name' => 'felcv']);
        $this->user = User::factory()->create();

        $felccPermission = Permission::create([
            'name' => 'reports.view',
            'unit_id' => $this->felccUnit->id
        ]);
        $felcvPermission = Permission::create([
            'name' => 'reports.view',
            'unit_id' => $this->felcvUnit->id
        ]);
        $role = Role::factory()->create([
            'unit_id' => $this->felccUnit->id
        ]);

        $this->user->permissions()->attach($felccPermission->id);
        $this->user->permissions()->attach($felcvPermission->id);
        $this->user->roles()->attach($role->id, ['granted_at' => now()]);
    }

    #[Test]
    public function can_search_felcc_complements_via_api()
    {
        $complement = FELCCComplement::factory()->create([
            'nature' => 'ROBO'
        ]);
        $report = Report::factory()->create([
            'report_unit' => 'felcc',
            'report_code' => '123456'
        ]);
        $report->complement()->associate($complement);
        $report->save();

        $params = [
            'prompt' => 'robo',
            'fields' => ['id', 'nature'],
            'search' => ['nature']
        ];

        $response = $this->actingAs($this->user)->getJson('/api/felcc-complements?' . http_build_query($params));

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['id', 'nature']
            ]);
    }

    #[Test]
    public function can_search_felcv_complements_via_api()
    {
        $complement = FELCVComplement::factory()->create([
            'nature' => 'VIOLENCIA FAMILIAR'
        ]);
        $report = Report::factory()->create([
            'report_unit' => 'felcv',
            'report_code' => 'FELCV001'
        ]);
        $report->complement()->associate($complement);
        $report->save();

        $params = [
            'prompt' => 'violencia',
            'fields' => ['id', 'nature'],
            'search' => ['nature']
        ];

        $response = $this->actingAs($this->user)->getJson('/api/felcv-complements?' . http_build_query($params));

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['id', 'nature']
            ]);
    }

    #[Test]
    public function guests_cannot_access_felcc_complements_api()
    {
        $response = $this->getJson('/api/felcc-complements');

        $response->assertStatus(401);
    }

    #[Test]
    public function guests_cannot_access_felcv_complements_api()
    {
        $response = $this->getJson('/api/felcv-complements');

        $response->assertStatus(401);
    }
}
