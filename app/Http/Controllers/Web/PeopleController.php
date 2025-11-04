<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\PersonService;
use App\Models\Person;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use App\Utils\Person\UpdateUtils as PersonUpdate;

class PeopleController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Person::class);

        $people = PersonService::getIndexPeople($request);

        return Inertia::render('people/index', [
            'people' => $people,
            'filters' => $request->all()
        ]);
    }

    public function show(Person $person)
    {
        $this->authorize('view', $person);

        $person = PersonService::getPerson($person);

        if (count($person['reports']) === 0) return redirect()->route('people.index')->withErrors(['error' => 'La persona solicitada no existe o ha sido eliminada.']);

        return Inertia::render('people/show', [
            'person' => $person,
        ]);
    }

    public function update(Request $request, Person $person)
    {
        $this->authorize('update', $person);

        DB::beginTransaction();
        try {
            $person = PersonService::updatePerson($person, collect($request->all()));
            PersonUpdate::createLog($request, $person);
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
