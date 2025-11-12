<?php

namespace App\Http\Controllers\Web;

use App\Http\Services\StatisticsService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;


class StatisticsController
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $this->authorize('viewStatistics');
        return Inertia::render('statistics/index', [
            'counts' => fn() => StatisticsService::getCountStatistics($request),
            'coords' => fn() => StatisticsService::getCoordsStatistics($request),
            'natures' => fn() => StatisticsService::getNatureStatistics(),
            'graph' => fn() => StatisticsService::getGraphStatistics($request),
            'filters' => [
                'counts' => $request->input('counts', []),
                'heatmap' => $request->input('heatmap', []),
                'graph' => $request->input('graph', [
                    'reports' => [],
                    'natures' => []
                ])
            ],
        ]);
    }
}
