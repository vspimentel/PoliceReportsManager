<?php

namespace App\Http\Services;

use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

use App\Utils\Report\CreateUtils as ReportCreate;
use App\Utils\Report\UpdateUtils as ReportUpdate;
use App\Utils\Report\ReadUtils as ReportRead;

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

        $reports = ReportRead::joinWithComplements($reports, ['nature']);
        $reports = ReportRead::filterReports($reports, $request);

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
        $reports = ReportRead::filterReports($reports, request());
        return $reports->get();
    }

    public static function searchReports(Request $request)
    {
        $prompt = $request->prompt;
        $fields = $request->fields;
        $search = $request->search;

        $reports = Report::query();
        if (in_array('nature', $fields)) {
            $reports = ReportRead::joinWithComplements($reports, ['nature']);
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
                $reports->orWhere($s, 'like', "%{$prompt}%");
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
            isset($request['images']) && ReportCreate::createImages($report, $request['images']);
            isset($request['related_reports']) && ReportCreate::createRelatedReports($report, $request['related_reports']);
            ReportCreate::createComplement($report, $request['complement']);
            return $report;
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception('Error al crear la denuncia: ' . $e->getMessage());
        }
    }

    public static function updateReport(Request $request, Report $report)
    {
        try {
            $request = Report::validate($request->all(), true);
            $report->fill($request);
            $report->save();
            isset($request['images']) && ReportUpdate::updateImages($report, $request['images']);
            isset($request['related_reports']) && ReportUpdate::updateRelatedReports($report, $request['related_reports']);
            ReportUpdate::updateComplement($report, $request['complement']);
            return $report;
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception('Error al editar la denuncia: ' . $e->getMessage());
        }
    }
}
