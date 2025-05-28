<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Services\PersonService;
use Illuminate\Http\Request;

class PeopleAPIController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $results = PersonService::searchPeople($request);
        return response()->json($results);
    }
}
