<?php

namespace App\Http\Services;

use App\Models\Person;
use App\Utils\CommonUtils;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\Person\CreateUtils as PersonCreate;
use App\Utils\Person\UpdateUtils as PersonUpdate;
use Illuminate\Validation\ValidationException;
use App\Utils\Person\ReadUtils as PersonRead;

class PersonService
{

    public static function getIndexPeople(Request $request)
    {
        $people = Person::query()
            ->select(
                'id',
                'photo',
                'name',
                'ci',
                'birthday',
                'sex',
                'civil_status',
                'nationality',
                'occupation',
                'reports'
            );

        $people = PersonRead::filterPeople($people, $request);
        $people = PersonRead::joinWithCount($people);

        $people->orderBy($request->sortBy ?? 'name', $request->order ?? 'asc');
        return $people->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function searchPeople(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = Person::query();

        $selects = [];
        foreach ($fields as $field) {
            $selects[] = in_array($field, $search) ? DB::raw("UPPER($field) AS $field") : $field;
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

    public static function createPerson(array $request, ?int $i = null)
    {
        try {
            $request = Person::validate($request);
            $person = new Person();
            $person->fill($request);
            $person = isset($request['photo']) ? PersonCreate::savePhoto($person, $request['photo']) : $person;
            $person->save();
            return $person;
        } catch (ValidationException $e) {
            throw CommonUtils::addIndexToException($e, $i);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePerson(Person $person, array $request, ?int $i = null)
    {
        try {
            $request = Person::validate($request, true);
            $oldPhoto = $person->photo;
            $person->fill($request);
            $person = PersonUpdate::updatePhoto($person, $request['photo'], $oldPhoto);
            $person->save();
            return $person;
        } catch (ValidationException $e) {
            throw $i ? CommonUtils::addIndexToException($e, $i) : $e;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
