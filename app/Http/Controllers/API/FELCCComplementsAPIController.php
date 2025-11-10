<?php

namespace App\Http\Controllers\API;

use App\Http\Services\FELCCComplementService;
use Illuminate\Http\Request;

class FELCCComplementsAPIController
{
    public function index(Request $request)
    {
        $results = FELCCComplementService::searchFELCCComplements($request);
        return response()->json($results);
    }
}
