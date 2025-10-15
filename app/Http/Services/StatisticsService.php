<?php

namespace App\Http\Services;

use App\Models\Report;
use App\Utils\Statistics\CountUtils;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Utils\Report\ReadUtils as ReportRead;
use App\Utils\Statistics\HeatmapUtils;

class StatisticsService
{
    public static function getCountStatistics(Request $request)
    {
        $counts = Report::query()
            ->select(
                'report_class',
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('report_class');

        $counts = CountUtils::filterCounts($counts, $request);

        return $counts->get();
    }

    public static function getNatureStatistics(Request $request)
    {
        $natures = Report::query()
            ->select(
                'report_class',
                'nature',
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('report_class', 'nature')
            ->orderBy('count', 'desc');

        $natures = ReportRead::joinWithComplements($natures, ['nature']);

        return $natures->get();
    }

    public static function getCoordsStatistics(Request $request)
    {
        $coords = Report::query()
            ->select(
                'report_class',
                'nature',
                'lat',
                'lng',
            );

        $coords = ReportRead::joinWithComplements($coords, ['nature']);
        $coords = HeatmapUtils::filterCoords($coords, $request);

        return $coords->get();
    }
}
