<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\StatisticsService;
use Illuminate\Http\Request;

class StatisticsAPIController extends Controller
{

    public function index(Request $request)
    {
        $statistics = StatisticsService::getGraphStatistics($request);
        return response()->json($statistics);
    }
}
