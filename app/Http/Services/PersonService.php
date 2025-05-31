<?php

namespace App\Http\Services;

use App\Models\FELCCComplement;
use App\Models\Person;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PersonService
{
    static function searchPeople(Request $request)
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
                $reports->orWhere($s, 'like', '%' . $prompt . '%');
            }
        });

        $reports->distinct()->limit(5);

        return $reports->get();
    }

    static function getPersonByCI($ci)
    {
        $person = Person::where('ci', $ci)->first();
        if ($person) {
            return $person;
        }
        return null;
    }
}
