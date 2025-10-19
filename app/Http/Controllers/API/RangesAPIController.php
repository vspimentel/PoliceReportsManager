<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\StatisticsService;
use Illuminate\Http\Request;

class RangesAPIController extends Controller
{

    public function index(Request $request)
    {
        $filters = StatisticsService::getFiltersRanges($request);
        return response()->json($filters);
    }
}
