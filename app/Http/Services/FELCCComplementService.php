<?php

namespace App\Http\Services;

use App\Models\FELCCComplement;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use App\Utils\FELCCComplement\CreateUtils as FELCCComplementCreate;
use App\Utils\FELCCComplement\UpdateUtils as FELCCComplementUpdate;
use Illuminate\Support\Collection;

class FELCCComplementService
{
    public static function searchFELCCComplements(Request $request)
    {
        $prompt = strtoupper($request->get('prompt'));
        $fields = $request->get('fields');
        $search = $request->get('search');

        $fields = array_map(function ($field) {
            return "TRIM($field) as $field";
        }, $fields);

        $reports = FELCCComplement::query()
            ->selectRaw(implode(', ', $fields))
            ->where(function ($query) use ($search, $prompt) {
                foreach ($search as $field) {
                    $query->orWhereRaw("UPPER($field) LIKE ?", ["%{$prompt}%"]);
                }
            })
            ->distinct()
            ->limit(5);

        return $reports->get();
    }

    public static function getFELCCReport(Report $report)
    {
        $report = $report->load(
            'user',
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

    public static function createFELCCComplement(Collection $data): FELCCComplement
    {
        try {
            $data = FELCCComplement::validate($data->all());
            $complement = FELCCComplement::create($data->all());
            !empty($data->get('people')) && FELCCComplementCreate::createPeople($complement, $data->get("people"));
            !empty($data->get('properties')) && FELCCComplementCreate::createProperties($complement, $data->get("properties"));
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
            !empty($data->get('people')) && FELCCComplementUpdate::updatePeople($complement, $data->get("people"));
            !empty($data->get('properties')) && FELCCComplementUpdate::updateProperties($complement, $data->get("properties"));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
