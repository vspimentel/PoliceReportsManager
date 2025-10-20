<?php

namespace App\Utils\Statistics;

use App\Models\Report;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use App\Utils\Report\ReadUtils as ReportRead;

class NaturesGraphicUtils
{
    public static function getYearlyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('natures', []));

        $natures = Report::query()
            ->select(
                'report_class as type',
                'nature as label',
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label')
            ->orderBy('data', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        if ($graphFilters->get('year')) {
            $natures->whereYear('event_datetime', $graphFilters->get('year'));
        }

        if ($filters->get('type') != 'all') {
            $natures->where('report_class', $filters->get('type'));
        }

        return $natures->get();
    }

    public static function getMonthlyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('natures', []));
        $reportsFilters = collect($filters->get('reports', []));

        $natures = Report::query()
            ->select(
                'report_class as type',
                'nature as label',
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label')
            ->orderBy('data', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        if ($reportsFilters->get('year')) {
            $natures->whereYear('event_datetime', $reportsFilters->get('year'));
        } else {
            $year = Report::query()
                ->select(DB::raw('MAX(EXTRACT(YEAR FROM event_datetime)) as year'))
                ->first()->year;
            $natures->whereYear('event_datetime', $year);
        }

        if ($graphFilters->get('month')) {
            $natures->whereMonth('event_datetime', $graphFilters->get('month'));
        } else {
            $year ??= $graphFilters->get('year');
            $month = Report::query()
                ->select(DB::raw('MAX(EXTRACT(MONTH FROM event_datetime)) as month'))
                ->whereYear('event_datetime', $year)
                ->first()->month;
            $natures->whereMonth('event_datetime', $month);
        }

        if ($filters->get('type') != 'all') {
            $natures->where('report_class', $filters->get('type'));
        }

        return $natures->get();
    }

    public static function getWeeklyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('natures', []));
        $reportsFilters = collect($filters->get('reports', []));

        $natures = Report::query()
            ->select(
                'report_class as type',
                'nature as label',
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label')
            ->orderBy('data', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        if ($reportsFilters->get('since')) {
            $natures->whereDate('event_datetime', '>=', $reportsFilters->get('since'));
        }

        if ($reportsFilters->get('until')) {
            $natures->whereDate('event_datetime', '<=', $reportsFilters->get('until'));
        }

        $natures->whereRaw('EXTRACT(DOW FROM event_datetime) = ?', [$graphFilters->get('weekday') ?? 0]);

        if ($filters->get('type') != 'all') {
            $natures->where('report_class', $filters->get('type'));
        }

        return $natures->get();
    }

    public static function getDailyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('natures', []));
        $reportsFilters = collect($filters->get('reports', []));

        $natures = Report::query()
            ->select(
                'report_class as type',
                'nature as label',
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label')
            ->orderBy('data', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        if ($reportsFilters->get('year')) {
            $natures->whereYear('event_datetime', $reportsFilters->get('year'));
        } else {
            $year = Report::query()
                ->select(DB::raw('MAX(EXTRACT(YEAR FROM event_datetime)) as year'))
                ->first()->year;
            $natures->whereYear('event_datetime', $year);
        }

        if ($reportsFilters->get('month')) {
            $natures->whereMonth('event_datetime', $reportsFilters->get('month'));
        } else {
            $year ??= $graphFilters->get('year');
            $month = Report::query()
                ->select(DB::raw('MAX(EXTRACT(MONTH FROM event_datetime)) as month'))
                ->whereYear('event_datetime', $year)
                ->first()->month;
            $natures->whereMonth('event_datetime', $month);
        }

        if ($graphFilters->get('sinceDay')) {
            $natures->whereDate('event_datetime', '>=', $graphFilters->get('sinceDay'));
        }

        if ($graphFilters->get('untilDay')) {
            $natures->whereDate('event_datetime', '<=', $graphFilters->get('untilDay'));
        }

        if ($filters->get('type') != 'all') {
            $natures->where('report_class', $filters->get('type'));
        }

        return $natures->get();
    }

    public static function getHourlyData(Collection $filters)
    {
        $graphFilters = collect($filters->get('natures', []));
        $reportsFilters = collect($filters->get('reports', []));

        $natures = Report::query()
            ->select(
                'report_class as type',
                'nature as label',
                DB::raw('COUNT(*) as data')
            )
            ->groupBy('type', 'label')
            ->orderBy('data', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        if ($reportsFilters->get('since')) {
            $natures->whereDate('event_datetime', '>=', $reportsFilters->get('since'));
        }

        if ($reportsFilters->get('until')) {
            $natures->whereDate('event_datetime', '<=', $reportsFilters->get('until'));
        }

        if ($graphFilters->get('sinceTime')) {
            $natures->whereTime('event_datetime', '>=', $graphFilters->get('sinceTime'));
        }

        if ($graphFilters->get('untilTime')) {
            $natures->whereTime('event_datetime', '<=', $graphFilters->get('untilTime'));
        }

        if ($filters->get('type') != 'all') {
            $natures->where('report_class', $filters->get('type'));
        }

        return $natures->get();
    }
}
