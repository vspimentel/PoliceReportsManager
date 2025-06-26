<?php

namespace App\Http\Services;

use App\Models\FELCCComplement;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\FELCCComplement\CreateUtils as FELCCComplementCreate;
use App\Utils\FELCCComplement\UpdateUtils as FELCCComplementUpdate;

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
                $reports->orWhere($s, 'like', "%{$prompt}%");
            }
        });

        $reports->distinct()->limit(5);

        return $reports->get();
    }

    public static function createFELCCComplement(Report $report, array $request): FELCCComplement
    {
        try {
            $request = FELCCComplement::validate($request);
            $complement = new FELCCComplement();
            $complement->fill($request);
            $complement->report()->associate($report);
            $complement->save();
            isset($request['people']) && FELCCComplementCreate::createPeople($complement, $request['people']);
            isset($request['properties']) && FELCCComplementCreate::createProperties($complement, $request['properties']);
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateFELCCComplement(Report $report, array $request): FELCCComplement
    {
        try {
            $request = FELCCComplement::validate($request);
            $complement = FELCCComplement::find($report->complement->id);
            $complement->fill($request);
            $complement->save();
            isset($request['people']) && FELCCComplementUpdate::updatePeople($complement, $request['people']);
            isset($request['properties']) && FELCCComplementUpdate::updateProperties($complement, $request['properties']);
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
