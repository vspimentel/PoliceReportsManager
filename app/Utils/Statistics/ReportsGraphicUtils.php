<?php

namespace App\Utils\Statistics;

use App\Models\Report;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ReportsGraphicUtils
{
    public static function getYearlyData(Collection $filters)
    {
        //dd($filters);
        $reports = Report::query()
            ->select(
                'report_unit as unit',
                DB::raw('EXTRACT(YEAR FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('report_unit', 'label');

        if ($filters->get('unit') != 'all') {
            $reports->where('report_unit', $filters->get('unit'));
        }

        return $reports;
    }

    public static function getMonthlyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('reports', []));
        $reports = Report::query()
            ->select(
                'report_unit as unit',
                DB::raw('EXTRACT(MONTH FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('report_unit', 'label');

        if ($graphFilters->get('year')) {
            $reports->whereYear('event_datetime', $graphFilters->get('year'));
        } else {
            $year = Report::query()
                ->select(DB::raw('MAX(EXTRACT(YEAR FROM event_datetime)) as year'))
                ->first()->year;
            $reports->whereYear('event_datetime', $year);
        }

        if ($filters->get('unit') != 'all') {
            $reports->where('report_unit', $filters->get('unit'));
        }

        return $reports;
    }

    public static function getWeeklyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('reports', []));

        $reports = Report::query()
            ->select(
                'report_unit as unit',
                DB::raw('EXTRACT(DOW FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('report_unit', 'label');

        if ($graphFilters->get('since')) {
            $reports->whereDate('event_datetime', '>=', $graphFilters->get('since'));
        }

        if ($graphFilters->get('until')) {
            $reports->whereDate('event_datetime', '<=', $graphFilters->get('until'));
        }

        if ($filters->get('unit') != 'all') {
            $reports->where('report_unit', $filters->get('unit'));
        }

        return $reports;
    }

    public static function getDailyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('reports', []));

        $reports = Report::query()
            ->select(
                'report_unit as unit',
                DB::raw('EXTRACT(DAY FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('report_unit', 'label');

        if ($graphFilters->get('year')) {
            $reports->whereYear('event_datetime', $graphFilters->get('year'));
        } else {
            $year = Report::query()
                ->select(DB::raw('MAX(EXTRACT(YEAR FROM event_datetime)) as year'))
                ->first()->year;
            $reports->whereYear('event_datetime', $year);
        }

        if ($graphFilters->get('month')) {
            $reports->whereMonth('event_datetime', $graphFilters->get('month'));
        } else {
            $year ??= $graphFilters->get('year');
            $month = Report::query()
                ->select(DB::raw('MAX(EXTRACT(MONTH FROM event_datetime)) as month'))
                ->whereYear('event_datetime', $year)
                ->first()->month;
            $reports->whereMonth('event_datetime', $month);
        }

        if ($filters->get('unit') != 'all') {
            $reports->where('report_unit', $filters->get('unit'));
        }

        return $reports;
    }

    public static function getHourlyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('reports', []));

        $reports = Report::query()
            ->select(
                'report_unit as unit',
                DB::raw('EXTRACT(HOUR FROM event_datetime) as label'),
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('report_unit', 'label');

        if ($graphFilters->get('since')) {
            $reports->whereDate('event_datetime', '>=', $graphFilters->get('since'));
        }

        if ($graphFilters->get('until')) {
            $reports->whereDate('event_datetime', '<=', $graphFilters->get('until'));
        }

        if ($filters->get('unit') != 'all') {
            $reports->where('report_unit', $filters->get('unit'));
        }

        return $reports;
    }
}
