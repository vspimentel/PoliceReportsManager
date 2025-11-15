<?php

namespace Tests\Feature\Statistics;

use App\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tests\UsesPostgresDatabase;

class StatisticsControllerTest extends TestCase
{
    use UsesPostgresDatabase;
    protected ?User $user = null;
    protected ?User $unauthorized = null;

    protected function setUp(): void
    {
        parent::setUp();

        $this->ensureMinimumData('units', 2);


        $this->user = User::where('email', 'vito.santiago.pimentel@gmail.com')->first();

        if (!$this->user) $this->markTestSkipped('User not found');

        $this->unauthorized = User::where('email', '!=', 'vito.santiago.pimentel@gmail.com')->first();

        if (!$this->unauthorized) $this->markTestSkipped('Unauthorized user not found');
    }

    #[Test]
    public function guests_cannot_view_statistics()
    {
        $response = $this->get(route('statistics.index'));

        $response->assertRedirect(route('login'));
    }

    #[Test]
    public function unauthorized_users_cannot_view_statistics()
    {
        $response = $this->actingAs($this->unauthorized)->get(route('statistics.index'));

        $response->assertStatus(403);
    }

    #[Test]
    public function authorized_users_can_view_statistics_page()
    {
        $this->ensureMinimumData('reports', 1);

        $response = $this->actingAs($this->user)->get(route('statistics.index'));

        $response->assertStatus(200);
    }

    #[Test]
    public function statistics_page_includes_counts_data()
    {
        $this->ensureMinimumData('reports', 5);

        $response = $this->actingAs($this->user)->get(route('statistics.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->has('counts')->has('coords')->has('natures')->has('graph')->has('filters'));
    }


    #[Test]
    public function statistics_page_accepts_count_filters()
    {
        $filters = [
            'counts' => [
                'start_date' => '2024-01-01',
                'end_date' => '2024-12-31'
            ]
        ];

        $response = $this->actingAs($this->user)->get(route('statistics.index', $filters));

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->where('filters.counts.start_date', '2024-01-01')->where('filters.counts.end_date', '2024-12-31'));
    }

    #[Test]
    public function statistics_page_accepts_heatmap_filters()
    {
        $filters = [
            'heatmap' => [
                'start_date' => '2024-01-01',
                'end_date' => '2024-12-31'
            ]
        ];

        $response = $this->actingAs($this->user)->get(route('statistics.index', $filters));

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->where('filters.heatmap.start_date', '2024-01-01')->where('filters.heatmap.end_date', '2024-12-31'));
    }

    #[Test]
    public function statistics_page_accepts_graph_filters()
    {
        $filters = [
            'graph' => [
                'reports' => ['felcc', 'felcv'],
                'nature' => 'HURTO'
            ]
        ];

        $response = $this->actingAs($this->user)
            ->get(route('statistics.index', $filters));

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->where('filters.graph.reports', ['felcc', 'felcv'])->where('filters.graph.nature', 'HURTO'));
    }

    #[Test]
    public function statistics_page_has_default_graph_filters()
    {
        $response = $this->actingAs($this->user)->get(route('statistics.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn($page) => $page->where('filters.graph', ['reports' => [], 'natures' => []]));
    }
}
