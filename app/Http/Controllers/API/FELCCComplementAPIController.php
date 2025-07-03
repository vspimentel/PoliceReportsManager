<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\FELCCComplementService;
use Illuminate\Http\Request;

class FELCCComplementAPIController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $results = FELCCComplementService::searchFELCCComplements($request);
        return response()->json($results);
    }
}
