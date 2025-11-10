<?php

namespace App\Http\Controllers\API;

use App\Http\Services\StatisticsService;
use Illuminate\Http\Request;

class RangesAPIController
{

    public function index(Request $request)
    {
        $filters = StatisticsService::getFiltersRanges($request);
        return response()->json($filters);
    }
}
