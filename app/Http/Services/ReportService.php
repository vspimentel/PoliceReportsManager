<?php

namespace App\Http\Services;

use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use App\Utils\Report\CreateUtils as ReportCreate;
use App\Utils\Report\UpdateUtils as ReportUpdate;
use App\Utils\Report\ReadUtils as ReportRead;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

class ReportService
{
    public static function getIndexReports(Request $request)
    {
        $reports = Report::query()
            ->select(
                'reports.id',
                'report_code',
                'event_datetime',
                'department',
                'municipality',
                'street',
                'nature',
            );

        $reports = ReportRead::joinWithComplements($reports, ['nature']);
        $reports = ReportRead::filterReports($reports, $request);
        $reports = ReportRead::filterAuthorizedReports($reports);

        if ($request->filled('bounds.sw') && $request->filled('bounds.ne')) {
            $bounds = $request->get('bounds');
            $reports->whereBetween('lat', [$bounds['sw']['lat'], $bounds['ne']['lat']])
                ->whereBetween('lng', [$bounds['sw']['lng'], $bounds['ne']['lng']]);
        }

        $reports->orderBy($request->get('sortBy') ?? 'event_datetime', $request->get('order') ?? 'desc');
        return $reports->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function getMapReports()
    {
        $reports = Report::query()
            ->select(
                'lng',
                'lat'
            );
        $reports = ReportRead::joinWithComplements($reports, ['nature']);
        $reports = ReportRead::filterReports($reports, request());
        $reports = ReportRead::filterAuthorizedReports($reports);

        return $reports->get();
    }

    public static function searchReports(Request $request)
    {
        $prompt = strtoupper($request->get('prompt'));
        $fields = $request->get('fields');
        $search = $request->get('search');
        $unit = $request->get('unit');

        $fields = array_map(function ($field) {
            return "TRIM($field) as $field";
        }, $fields);

        $reports = Report::query()
            ->selectRaw(implode(', ', $fields))
            ->where(function ($query) use ($search, $prompt) {
                foreach ($search as $field) {
                    $query->orWhereRaw("UPPER($field) LIKE ?", ["%{$prompt}%"]);
                }
            })
            ->where('deleted', false)
            ->distinct()
            ->limit(5);

        if ($unit !== 'all') {
            $reports->where('report_unit', $unit);
        }

        $complements = array_reduce(
            $fields,
            fn($carry, $item) => explode('.', $item)[0] === 'complements' ? [...$carry, explode('.', $item)[1]] : $carry,
            []
        );

        if (count($complements) > 0) $reports = ReportRead::joinWithComplements($reports, $complements);

        return $reports->get();
    }

    public static function getReport(Report $report)
    {
        if ($report->deleted) return null;
        $report = match ($report->report_unit) {
            'felcc' => FELCCComplementService::getFELCCReport($report),
            'felcv' => FELCVComplementService::getFELCVReport($report),
            default => $report,
        };
        return $report;
    }

    public static function createReport(Collection $data)
    {
        try {
            $data = Report::validate($data->all());
            $report = new Report();
            $report->fill($data->all());
            $report->user()->associate(Auth::user());
            $report = ReportCreate::createComplement($report, collect($data->get('complement')));
            !empty($data->get('images')) && ReportCreate::createImages($report, $data->get('images'));
            !empty($data->get('related_reports')) && ReportCreate::createRelatedReports($report, $data->get('related_reports'));
            return $report;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateReport(Collection $data, Report $report)
    {
        try {
            $data = Report::validate($data->all(), true);
            $report->update($data->all());
            ReportUpdate::updateComplement($report, collect($data->get('complement')));
            !empty($data->get('images')) && ReportUpdate::updateImages($report, $data->get('images'));
            !empty($data->get('related_reports')) && ReportUpdate::updateRelatedReports($report, $data->get('related_reports'));
            return $report;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function deleteReport(Report $report)
    {
        try {
            $report->deleted = true;
            $report->save();
        } catch (Exception $e) {
            throw $e;
        }
    }
}
