<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\FELCVComplementService;
use Illuminate\Http\Request;

class FELCVComplementAPIController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $results = FELCVComplementService::searchFELCVComplements($request);
        return response()->json($results);
    }
}
