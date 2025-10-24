<?php

namespace App\Http\Services;

use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use App\Utils\Report\CreateUtils as ReportCreate;
use App\Utils\Report\UpdateUtils as ReportUpdate;
use App\Utils\Report\ReadUtils as ReportRead;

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
        $reports = ReportRead::filterAuthorizedReports($reports);
        $reports = ReportRead::filterReports($reports, $request);

        if ($request->filled('bounds.sw') && $request->filled('bounds.ne')) {
            $bounds = $request->bounds;
            $reports->whereBetween('lat', [$bounds['sw']['lat'], $bounds['ne']['lat']])
                ->whereBetween('lng', [$bounds['sw']['lng'], $bounds['ne']['lng']]);
        }

        $reports->orderBy($request->sortBy ?? 'event_datetime', $request->order ?? 'desc');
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

        return $reports->get();
    }

    public static function searchReports(Request $request)
    {
        $prompt = strtoupper($request->prompt);
        $fields = $request->fields;
        $search = $request->search;

        $reports = Report::query()
            ->select($fields)
            ->where(function ($query) use ($search, $prompt) {
                foreach ($search as $field) {
                    $query->orWhereRaw("UPPER($field) LIKE ?", ["%{$prompt}%"]);
                }
            })
            ->distinct()
            ->limit(5);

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
        $report = match ($report->report_unit) {
            'felcc' => FELCCComplementService::getFELCCReport($report),
            'felcv' => FELCVComplementService::getFELCVReport($report),
            default => $report,
        };
        return $report;
    }

    public static function createReport(Request $request)
    {
        try {
            $request = Report::validate($request->all());
            $report = new Report();
            $report->fill($request->all());
            $report->user_id = 1;
            $report = ReportCreate::createComplement($report, collect($request->get('complement')));
            $request->has('images') && ReportCreate::createImages($report, $request->get('images'));
            $request->has('related_reports') && ReportCreate::createRelatedReports($report, $request->get('related_reports'));
            return $report;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateReport(Request $request, Report $report)
    {
        try {
            $request = Report::validate($request->all(), true);
            $report->update($request->all());
            ReportUpdate::updateComplement($report, collect($request->get('complement')));
            $request->has('images') && ReportUpdate::updateImages($report, $request->get('images'));
            $request->has('related_reports') && ReportUpdate::updateRelatedReports($report, $request->get('related_reports'));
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
