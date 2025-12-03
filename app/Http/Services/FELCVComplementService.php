<?php

namespace App\Http\Services;

use App\Models\FELCVComplement;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use App\Utils\FELCVComplement\CreateUtils as FELCVComplementCreate;
use App\Utils\FELCVComplement\UpdateUtils as FELCVComplementUpdate;
use Illuminate\Support\Collection;

class FELCVComplementService
{
    public static function searchFELCVComplements(Request $request)
    {
        $prompt = strtoupper($request->prompt);
        $fields = $request->fields;
        $search = $request->search;

        $fields = array_map(function ($field) {
            return "TRIM($field) as $field";
        }, $fields);

        $reports = FELCVComplement::query()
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

    public static function getFELCVReport(Report $report)
    {
        $report = $report->load(
            'user',
            'complement.people',
            'images',
        );

        $report->complement->people->each(fn($person) => $person->pivot->load('snapshot'));

        $report['related_reports'] = $report->relatedReports();
        foreach ($report['related_reports'] as $r) {
            $r['complement'] = $r->complement;
        }

        return $report;
    }

    public static function createFELCVComplement(Collection $data): FELCVComplement
    {
        try {
            $data = FELCVComplement::validate($data->all());
            $complement = FELCVComplement::create($data->all());
            !empty($data->get('people')) && FELCVComplementCreate::createPeople($complement, $data->get('people'));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateFELCVComplement(Report $report, Collection $data): FELCVComplement
    {
        try {
            $data = FELCVComplement::validate($data->all());
            $complement = FELCVComplement::find($report->complement->id);
            $complement->update($data->all());
            !empty($data->get('people')) && FELCVComplementUpdate::updatePeople($complement, $data->get('people'));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
