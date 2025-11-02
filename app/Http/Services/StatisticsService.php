<?php

namespace App\Http\Services;

use App\Models\Report;
use App\Utils\Statistics\CountUtils;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\Report\ReadUtils as ReportRead;
use App\Utils\Statistics\HeatmapUtils;
use App\Utils\Statistics\ReportsGraphicUtils as ReportsGraphic;
use App\Utils\Statistics\NaturesGraphicUtils as NaturesGraphic;

class StatisticsService
{
    public static function getCountStatistics(Request $request)
    {
        $counts = Report::query()
            ->select(
                'report_unit',
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('report_unit');

        $counts = ReportRead::filterAuthorizedReports($counts);
        $counts = CountUtils::filterCounts($counts, $request);

        return $counts->get();
    }

    public static function getNatureStatistics()
    {
        $natures = Report::query()
            ->select(
                'report_unit',
                'nature',
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('report_unit', 'nature')
            ->orderBy('count', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);
        $natures = ReportRead::filterAuthorizedReports($natures);

        return $natures->get();
    }

    public static function getCoordsStatistics(Request $request)
    {
        $coords = Report::query()
            ->select(
                'report_unit',
                'nature',
                'lat',
                'lng',
            );

        $coords = ReportRead::joinWithComplements($coords, ['nature']);
        $coords = ReportRead::filterAuthorizedReports($coords);
        $coords = HeatmapUtils::filterCoords($coords, $request);

        return $coords->get();
    }

    public static function getFiltersRanges(Request $request)
    {
        $filters = [];

        $years = Report::query()
            ->select(DB::raw('DISTINCT EXTRACT(YEAR FROM event_datetime) as year'))
            ->orderBy('year', 'desc');

        if ($request->filled('type')) $years->where('report_unit', $request->type);
        $years = $years->pluck('year');

        $year = $request->filled('year') ? $request->year : $years->first();

        $months = Report::query()
            ->select(DB::raw('DISTINCT EXTRACT(MONTH FROM event_datetime) as month'))
            ->where(DB::raw('EXTRACT(YEAR FROM event_datetime)'), $year)
            ->orderBy('month', 'desc');

        if ($request->filled('type')) $months->where('report_unit', $request->type);
        $months = $months->pluck('month');

        if ($request->distribution == 'yearly') {
            $filters['natures']['years'] = $years;
        }
        if ($request->distribution == 'monthly') {
            $filters['reports']['years'] = $years;
            $filters['natures']['months'] = $months;
        }
        if ($request->distribution == 'daily') {
            $filters['reports']['years'] = $years;
            $filters['reports']['months'] = $months;
        }

        return $filters;
    }

    public static function getGraphStatistics(Request $request)
    {
        return [
            'reports' => self::getReportsGraphic($request),
            'natures' => self::getNaturesGraphic($request),
        ];
    }

    public static function getReportsGraphic(Request $request)
    {
        $filters = collect($request->get('graph', []));
        $reports = match ($filters->get('distribution')) {
            'yearly' => ReportsGraphic::getYearlyData($filters),
            'monthly' => ReportsGraphic::getMonthlyData($filters),
            'weekly' => ReportsGraphic::getWeeklyData($filters),
            'daily' => ReportsGraphic::getDailyData($filters),
            'hourly' => ReportsGraphic::getHourlyData($filters),
            default => ReportsGraphic::getYearlyData($filters),
        };
        $reports = ReportsGraphic::filterGraph($reports, $filters);
        $reports = ReportRead::filterAuthorizedReports($reports);
        return $reports->get();
    }

    public static function getNaturesGraphic(Request $request)
    {
        $filters = collect($request->get('graph', []));
        $natures = match ($filters->get('distribution')) {
            'yearly' => NaturesGraphic::getYearlyData($filters),
            'monthly' => NaturesGraphic::getMonthlyData($filters),
            'weekly' => NaturesGraphic::getWeeklyData($filters),
            'daily' => NaturesGraphic::getDailyData($filters),
            'hourly' => NaturesGraphic::getHourlyData($filters),
            default => NaturesGraphic::getYearlyData($filters),
        };
        $natures = ReportRead::filterAuthorizedReports($natures);
        return $natures->get();
    }
}
