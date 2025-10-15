<?php

namespace App\Utils\Statistics;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class HeatmapUtils
{
    public static function filterCoords(Builder $coords, Request $request)
    {
        $filters = $request->input('heatmap', []);

        if ($request->filled('heatmap.sinceDate')) {
            $coords->whereDate('event_datetime', '>=', $filters['sinceDate']);
        }

        if ($request->filled('heatmap.untilDate')) {
            $coords->whereDate('event_datetime', '<=', $filters['untilDate']);
        }

        if ($request->filled('heatmap.sinceTime')) {
            $coords->whereTime('event_datetime', '>=', $filters['sinceTime']);
        }

        if ($request->filled('heatmap.untilTime')) {
            $coords->whereTime('event_datetime', '<=', $filters['untilTime']);
        }

        if ($request->filled('heatmap.types') && count($filters['types']) > 0) {
            $coords->whereIn('report_class', $filters['types']);
        }

        if ($request->filled('heatmap.natures') && count($filters['natures']) > 0) {
            $coords->whereIn('nature', $filters['natures']);
        }

        return $coords;
    }
}
