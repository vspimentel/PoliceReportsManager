<?php

namespace App\Http\Services;

use App\Models\FELCCComplement;
use App\Models\Person;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FELCCComplementService
{
    public static function searchComplements(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = FELCCComplement::query();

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
                $reports->orWhere($s, 'like', '%' . $prompt . '%');
            }
        });

        $reports->distinct()->limit(5);

        return $reports->get();
    }

    public static function createFELCCComplement(Report $report, array $request)
    {
        try {
            $request = FELCCComplement::validate($request);
            $complement = new FELCCComplement();
            $complement->fill($request);
            $complement->report()->associate($report);
            $complement->save();
            self::createPeople($complement, $request['people']);
            return $complement;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }

    private static function createPeople(FELCCComplement $complement, array $people)
    {
        try {
            foreach ($people as $person) {
                $pivot = FELCCComplement::validatePivot($person['pivot']);
                if ($found = Person::where('ci', $person['ci'])->first()) {
                    $person = PersonService::updatePerson($found, $person);
                } else {
                    $person = PersonService::createPerson($person);
                }
                $complement->people()->attach($person->id, $pivot);
            }
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
