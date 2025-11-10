<?php

namespace App\Http\Controllers\API;

use App\Http\Services\StatisticsService;
use Illuminate\Http\Request;

class StatisticsAPIController
{

    public function index(Request $request)
    {
        $statistics = StatisticsService::getGraphStatistics($request);
        return response()->json($statistics);
    }
}
