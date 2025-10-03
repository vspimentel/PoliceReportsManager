<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Services\PersonService;
use App\Models\Person;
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

    public function show(Person $person)
    {
        $reports = $person->reports();
        $reports = $reports->filter(fn($report) => !$report->deleted);
        foreach ($reports as $report) {
            $report['complement'] = $report->complement;
            $report['complement']['people'] = $report->complement->people;
        }
        $person['reports'] = $reports->values();
        return Inertia::render('people/show', [
            'person' => $person,
        ]);
    }
}
