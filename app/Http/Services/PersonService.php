<?php

namespace App\Http\Services;

use App\Models\Person;
use App\Utils\CommonUtils;
use Exception;
use Illuminate\Http\Request;
use App\Utils\Person\CreateUtils as PersonCreate;
use App\Utils\Person\UpdateUtils as PersonUpdate;
use Illuminate\Validation\ValidationException;
use App\Utils\Person\ReadUtils as PersonRead;
use Illuminate\Support\Collection;

class PersonService
{

    public static function getIndexPeople(Request $request)
    {
        $people = Person::query()
            ->select(
                'people.id',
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

        $people = PersonRead::joinWithCount($people);
        $people = PersonRead::filterPeople($people, $request);
        $people = PersonRead::filterAuthorizedPeople($people);

        $people->orderBy($request->get('sortBy') ?? 'name', $request->get('order') ?? 'asc');
        return $people->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function searchPeople(Request $request)
    {
        $prompt = strtoupper($request->get('prompt'));
        $fields = $request->get('fields');
        $search = $request->get('search');
        $unit = $request->get('unit');

        $fields = array_map(function ($field) {
            return "TRIM($field) as $field";
        }, $fields);

        $people = Person::query()
            ->selectRaw(implode(', ', $fields))
            ->where(function ($query) use ($search, $prompt) {
                foreach ($search as $field) {
                    $query->orWhereRaw("UPPER($field) LIKE ?", ["%{$prompt}%"]);
                }
            })
            ->distinct()
            ->limit(5);

        $people = PersonRead::joinWithCount($people);
        $people->where('reports', '>', 0);

        if ($unit !== 'all') {
            $people->join('person_units', 'people.id', '=', 'person_units.person_id')
                ->where('person_units.unit', $unit);
        }

        return $people->get();
    }

    public static function getPerson(Person $person)
    {
        $reports = PersonRead::filterAuthorizedReports($person->reports())
            ->filter(fn($report) => !$report->deleted)
            ->map(function ($report) {
                $report->load('complement.people');
                $report->complement->people = $report->complement->people->filter(fn($p) => !$p->is_anonymous);
                return $report;
            })->values();
        $person['reports'] = $reports;
        $person->load('units');
        return $person;
    }

    public static function getPersonByCI($ci)
    {
        return Person::where('ci', $ci)->first();
    }

    public static function createPerson(Collection $data, int|null $index = null)
    {
        try {
            $data = Person::validate($data->all());
            $person = Person::create($data->except("photo")->toArray());
            $person->increment('snapshots');
            $data->get('photo') && PersonCreate::savePhoto($person, $data->get("photo"));
            return $person;
        } catch (ValidationException $e) {
            throw CommonUtils::addIndexToException($e, $index);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updatePerson(Person $person, Collection $data, int|null $index = null)
    {
        try {
            $data = Person::validate($data->all(), true);
            $oldPhoto = $person->photo;
            $person->update($data->except("photo")->toArray());
            $person->increment('snapshots');
            PersonUpdate::updatePhoto($person, $data->get("photo"), $oldPhoto);
            $person->touch();
            return $person;
        } catch (ValidationException $e) {
            throw CommonUtils::addIndexToException($e, $index);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
