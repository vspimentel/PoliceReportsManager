<?php

namespace Tests\Feature\Statistics;

use App\Models\Permission;
use App\Models\Report;
use App\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tests\UsesPostgresDatabase;

class StatisticsAPIControllerTest extends TestCase
{
    use UsesPostgresDatabase;

    protected ?User $user = null;

    protected function setUp(): void
    {
        parent::setUp();

        $this->ensureMinimumData('units', 2);

        $this->user = User::where('email', 'vito.santiago.pimentel@gmail.com')->first();

        if (!$this->user) $this->markTestSkipped('User not found');
    }

    #[Test]
    public function guests_cannot_access_statistics_api()
    {
        $response = $this->getJson('/api/statistics');

        $response->assertStatus(401);
    }

    #[Test]
    public function authenticated_users_can_access_statistics_api()
    {
        $response = $this->actingAs($this->user)->getJson('/api/statistics');

        $response->assertStatus(200);
        $response->assertJson([]);
    }

    #[Test]
    public function statistics_api_returns_json_format()
    {
        $response = $this->actingAs($this->user)->getJson('/api/statistics');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/json');
    }

    #[Test]
    public function statistics_api_returns_graph_statistics()
    {
        $this->ensureMinimumData('reports', 3);

        $response = $this->actingAs($this->user)->getJson('/api/statistics');

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'reports' => [],
            'natures' => []
        ]);
    }

    #[Test]
    public function statistics_api_accepts_query_parameters()
    {
        $this->ensureMinimumData('reports', 5);

        $response = $this->actingAs($this->user)->getJson('/api/statistics?reports[]=felcc&reports[]=felcv');

        $response->assertStatus(200);
    }

    #[Test]
    public function statistics_api_accepts_date_filters()
    {
        $this->ensureMinimumData('reports', 1);

        $response = $this->actingAs($this->user)->getJson('/api/statistics?start_date=2024-01-01&end_date=2024-12-31');

        $response->assertStatus(200);
    }

    #[Test]
    public function statistics_api_accepts_nature_filters()
    {
        $this->ensureMinimumData('reports', 3);

        $response = $this->actingAs($this->user)->getJson('/api/statistics?natures[]=HURTO&natures[]=ROBO');

        $response->assertStatus(200);
    }

    #[Test]
    public function statistics_api_returns_consistent_structure()
    {
        $this->ensureMinimumData('reports', 5);

        $response = $this->actingAs($this->user)->getJson('/api/statistics');

        $response->assertStatus(200);
        $response->assertJsonStructure(['reports', 'natures']);
    }
}
