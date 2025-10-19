<?php

namespace App\Utils\Statistics;

use App\Models\Report;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportsGraphicUtils
{
    public static function getYearlyData(Request $request)
    {
        $reports = Report::query()
            ->select(
                'report_class as type',
                DB::raw('EXTRACT(YEAR FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label');

        if ($request->filled('type')) {
            $reports->where('report_class', $request->type);
        }

        return $reports->get();
    }

    public static function getMonthlyData(Request $request)
    {
        $reports = Report::query()
            ->select(
                'report_class as type',
                DB::raw('EXTRACT(MONTH FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label');

        if ($request->filled('year')) {
            $reports->whereYear('event_datetime', $request->year);
        } else {
            $year = Report::query()
                ->select(DB::raw('MAX(EXTRACT(YEAR FROM event_datetime)) as year'))
                ->first()->year;
            $reports->whereYear('event_datetime', $year);
        }

        if ($request->filled('type')) {
            $reports->where('report_class', $request->type);
        }

        return $reports->get();
    }
}
