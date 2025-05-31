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

    public function show(string $ci)
    {
        $person = PersonService::getPersonByCI($ci);
        if ($person) {
            return response()->json($person);
        } else {
            return response()->json([]);
        }
    }
}
