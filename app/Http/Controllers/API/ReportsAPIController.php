<?php

namespace App\Http\Controllers\API;

use App\Http\Services\ReportService;
use Illuminate\Http\Request;

class ReportsAPIController
{

    public function index(Request $request)
    {
        $results = ReportService::searchReports($request);
        return response()->json($results);
    }
}
