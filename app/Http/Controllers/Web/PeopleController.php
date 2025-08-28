<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Services\PersonService;
use Illuminate\Http\Request;
use Inertia\Inertia;


class PeopleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $people = PersonService::getIndexPeople($request);
        return Inertia::render('people/index', [
            'people' => $people,
            'filters' => $request->all()
        ]);
    }
}
