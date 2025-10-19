<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\FELCCComplementService;
use Illuminate\Http\Request;

class FELCCComplementsAPIController extends Controller
{
    public function index(Request $request)
    {
        $results = FELCCComplementService::searchFELCCComplements($request);
        return response()->json($results);
    }
}
