<?php

namespace App\Http\Services;

use App\Models\FELCVComplement;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\FELCVComplement\CreateUtils as FELCVComplementCreate;
use App\Utils\FELCVComplement\UpdateUtils as FELCVComplementUpdate;
use Illuminate\Support\Collection;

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

    public static function getFELCVReport(Report $report)
    {
        $report = $report->load(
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

    public static function createFELCVComplement(Report $report, Collection $data): FELCVComplement
    {
        try {
            $data = FELCVComplement::validate($data->all());
            $complement = FELCVComplement::create($data->all());
            $data->has('people') && FELCVComplementCreate::createPeople($complement, $data->get('people'));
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
            $data->has('people') && FELCVComplementUpdate::updatePeople($complement, $data->get('people'));
            return $complement;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
