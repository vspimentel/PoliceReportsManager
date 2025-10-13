<?php

namespace App\Http\Services;

use App\Models\Report;
use App\Utils\Statistics\CountUtils;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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
}
