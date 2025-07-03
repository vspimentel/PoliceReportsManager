<?php

namespace App\Http\Services;

use App\Models\FELCVComplement;
use App\Models\Report;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FELCVComplementService
{
    public static function searchFELCVComplements(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = FELCVComplement::query();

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

    public static function createFELCVComplement(Report $report, array $request)
    {
        // try {
        //     $request = FELCCComplement::validate($request);
        //     $complement = new FELCCComplement();
        //     $complement->fill($request);
        //     $complement->report()->associate($report);
        //     $complement->save();
        //     isset($request['people']) && FELCCComplementCreate::createPeople($complement, $request['people']);
        //     isset($request['properties']) && FELCCComplementCreate::createProperties($complement, $request['properties']);
        //     return $complement;
        // } catch (Exception $e) {
        //     throw $e;
        // }
    }

    public static function updateFELCVComplement(Report $report, array $request)
    {
        // try {
        //     $request = FELCCComplement::validate($request);
        //     $complement = FELCCComplement::find($report->complement->id);
        //     $complement->fill($request);
        //     $complement->save();
        //     isset($request['people']) && FELCCComplementUpdate::updatePeople($complement, $request['people']);
        //     isset($request['properties']) && FELCCComplementUpdate::updateProperties($complement, $request['properties']);
        //     return $complement;
        // } catch (Exception $e) {
        //     throw $e;
        // }
    }
}
