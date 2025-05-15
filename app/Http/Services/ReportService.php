<?php

namespace App\Http\Services;

use App\Models\Report;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;

class ReportService
{
    static function filterReports($reports, Request $request)
    {
        $complements = null;
        foreach (Report::REPORT_CLASSES as $complementClass) {
            $complement = $complementClass::query()->select('report_id', 'nature');
            if ($complements) {
                $complements->union($complement);
            } else {
                $complements = $complement;
            }
        }

        $reports->joinSub($complements, 'complements', function (JoinClause $join) {
            $join->on('reports.id', '=', 'complements.report_id');
        });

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

    static function getIndexReports(Request $request)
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

        $reports = self::filterReports($reports, $request);

        if ($request->filled('bounds.sw') && $request->filled('bounds.ne')) {
            $bounds = $request->bounds;
            $reports->whereBetween('lat', [$bounds['sw']['lat'], $bounds['ne']['lat']])
                ->whereBetween('lng', [$bounds['sw']['lng'], $bounds['ne']['lng']]);
        }

        $reports->orderBy('event_datetime', 'desc');

        return $reports->paginate(20)->withQueryString()->onEachSide(1);
    }

    static function getMapReports()
    {
        $reports = Report::query()
            ->select(
                'lng',
                'lat'
            );

        $reports = self::filterReports($reports, request());

        return $reports->get();
    }
}
