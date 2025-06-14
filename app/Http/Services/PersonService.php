<?php

namespace App\Http\Services;

use App\Helpers\FileTracker;
use App\Models\Person;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Utils\Person\CreateUtils as PersonCreate;
use App\Utils\Person\UpdateUtils as PersonUpdate;

class PersonService
{
    public static function searchPeople(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = Person::query();

        $selects = [];
        foreach ($fields as $field) {
            if (in_array($field, $search)) {
                $selects[] = DB::raw("UPPER($field) AS $field");
            } else {
                $selects[] = $field;
            }
        }
        $reports->select($selects);

        $reports->where(function ($reports) use ($search, $prompt) {
            foreach ($search as $s) {
                $reports->orWhere($s, 'like', "%{$prompt}%");
            }
        });

        $reports->distinct()->limit(5);

        return $reports->get();
    }

    public static function getPersonByCI($ci)
    {
        $person = Person::where('ci', $ci)->first();
        if ($person) {
            return $person;
        }
        return null;
    }

    public static function createPerson(array $request)
    {
        try {
            $request = Person::validate($request);
            $person = new Person();
            $person->fill($request);
            $person = isset($request['photo']) ? PersonCreate::savePhoto($person, $request['photo']) : $person;
            $person->save();
            return $person;
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception('Error al crear la persona: ' . $e->getMessage());
        }
    }

    public static function updatePerson(Person $person, array $request)
    {
        try {
            $request = Person::validate($request, true);
            $oldPhoto = $person->photo;
            $person->fill($request);
            $person = PersonUpdate::updatePhoto($person, $request['photo'], $oldPhoto);
            $person->save();
            return $person;
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception('Error al editar la persona: ' . $e->getMessage());
        }
    }
}
