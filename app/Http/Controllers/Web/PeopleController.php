<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\PersonService;
use App\Models\Person;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;


class PeopleController extends Controller
{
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

    public function update(Request $request, Person $person)
    {
        DB::beginTransaction();
        try {
            $person = PersonService::updatePerson($person, $request->all());
            DB::commit();
            FileTracker::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('people.show', $person->id)->with('success', 'Perfil actualizado correctamente.');
    }
}
