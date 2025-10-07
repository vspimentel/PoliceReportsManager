<?php

namespace App\Http\Services;

use App\Models\FELCCComplement;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\FELCCComplement\CreateUtils as FELCCComplementCreate;
use App\Utils\FELCCComplement\UpdateUtils as FELCCComplementUpdate;
use Illuminate\Support\Collection;

class FELCCComplementService
{
    public static function searchFELCCComplements(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = FELCCComplement::query();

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

    public static function getFELCCReport(Report $report)
    {
        $report = $report->load(
            'complement.people',
            'images',
            'complement.properties'
        );

        $report->complement->people->each(fn($person) => $person->pivot->load('snapshot'));

        $report['related_reports'] = $report->relatedReports();
        foreach ($report['related_reports'] as $r) {
            $r['complement'] = $r->complement;
        }

        return $report;
    }

    public static function createFELCCComplement(Report $report, Collection $data): FELCCComplement
    {
        try {
            $data = FELCCComplement::validate($data->all());
            $complement = FELCCComplement::create($data->all());
            $data->has('people') && FELCCComplementCreate::createPeople($complement, $data->get("people"));
            $data->has('properties') && FELCCComplementCreate::createProperties($complement, $data->get("properties"));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateFELCCComplement(Report $report, Collection $data): FELCCComplement
    {
        try {
            $data = FELCCComplement::validate($data->all());
            $complement = FELCCComplement::find($report->complement->id);
            $complement->update($data->all());
            $data->has('people') && FELCCComplementUpdate::updatePeople($complement, $data->get("people"));
            $data->has('properties') && FELCCComplementUpdate::updateProperties($complement, $data->get("properties"));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
