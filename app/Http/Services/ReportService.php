<?php

namespace App\Http\Services;

use App\Models\Report;
use Exception;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public static function getIndexReports(Request $request)
    {
        $reports = Report::query()
            ->select(
                'id',
                'report_code',
                'event_datetime',
                'department',
                'municipality',
                'street',
                'nature',
            );

        $reports = self::joinWithComplements($reports, ['nature']);
        $reports = self::filterReports($reports, $request);

        if ($request->filled('bounds.sw') && $request->filled('bounds.ne')) {
            $bounds = $request->bounds;
            $reports->whereBetween('lat', [$bounds['sw']['lat'], $bounds['ne']['lat']])
                ->whereBetween('lng', [$bounds['sw']['lng'], $bounds['ne']['lng']]);
        }

        $reports->orderBy('event_datetime', 'desc');

        return $reports->paginate(20)->withQueryString()->onEachSide(1);
    }

    public static function getMapReports()
    {
        $reports = Report::query()
            ->select(
                'lng',
                'lat'
            );

        $reports = self::filterReports($reports, request());

        return $reports->get();
    }

    private static function joinWithComplements($reports, $cols)
    {
        $complements = null;
        foreach (Report::REPORT_CLASSES as $complementClass) {
            $complement = $complementClass::query()->select('report_id', ...$cols);
            if ($complements) {
                $complements->union($complement);
            } else {
                $complements = $complement;
            }
        }

        $reports->joinSub($complements, 'complements', function (JoinClause $join) {
            $join->on('reports.id', '=', 'complements.report_id');
        });

        return $reports;
    }

    private static function filterReports($reports, Request $request)
    {

        if ($request->filled('prompt')) {
            $reports->where('report_code', 'like', '%' . $request->prompt . '%')
                ->orWhere('department', 'like', '%' . $request->prompt . '%')
                ->orWhere('municipality', 'like', '%' . $request->prompt . '%')
                ->orWhere('street', 'like', '%' . $request->prompt . '%')
                ->orWhere('nature', 'like', '%' . $request->prompt . '%');
        }

        if ($request->filled('since')) {
            $reports->where('event_datetime', '>=', $request->since);
        }

        if ($request->filled('until')) {
            $reports->where('event_datetime', '<=', $request->until);
        }

        if ($request->filled('types')) {
            $reports->whereIn('report_class', $request->types);
        }

        return $reports;
    }



    public static function searchReports(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = Report::query();
        if (in_array('nature', $fields)) {
            $reports = self::joinWithComplements($reports, ['nature']);
        }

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

    public static function createReport(Request $request)
    {
        try {
            $request = Report::validate($request->all());
            $report = new Report();
            $report->fill($request);
            $report->user_id = 1;
            $report->save();
            self::createImages($report, $request['images']);
            self::createRelatedReports($report, $request['related_reports']);
            self::createComplement($report, $request['complement']);
            return $report;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }

    private static function createImages(Report $report, array $images)
    {
        try {
            foreach ($images as $image) {
                $report->images()->attach($image);
            }
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }

    private static function createRelatedReports(Report $report, array $relatedReports)
    {
        try {
            foreach ($relatedReports as $relatedReport) {
                if ($report->id > $relatedReport) {
                    $report->childReports()->attach($relatedReport);
                } else {
                    $report->parentReports()->attach($relatedReport);
                }
            }
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }

    private static function createComplement(Report $report, array $complement)
    {
        try {
            switch ($report->report_class) {
                case 'felcc_report':
                    $complement = FELCCComplementService::createFELCCComplement($report, $complement);
                    break;
                case 'felcv_report':
                    break;
            }
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
