<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\ReportService;
use Illuminate\Http\Request;

class ReportsAPIController extends Controller
{

    public function index(Request $request)
    {
        $results = ReportService::searchReports($request);
        return response()->json($results);
    }
}
