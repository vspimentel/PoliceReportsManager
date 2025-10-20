<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Services\StatisticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;


class StatisticsController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('statistics/index', [
            'counts' => fn() => StatisticsService::getCountStatistics($request),
            'coords' => fn() => StatisticsService::getCoordsStatistics($request),
            'natures' => fn() => StatisticsService::getNatureStatistics($request),
            'graph' => fn() => StatisticsService::getGraphStatistics($request),
            'filters' => [
                'counts' => $request->input('counts', []),
                'heatmap' => $request->input('heatmap', []),
                'graph' => $request->input('graph', [])
            ],
        ]);
    }
}
