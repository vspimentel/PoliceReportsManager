<?php

namespace App\Utils\Statistics;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class HeatmapUtils
{
    public static function filterCoords(Builder $coords, Request $request)
    {
        $filters = collect($request->input('heatmap', []));

        if ($request->filled('heatmap.sinceDate')) {
            $coords->whereDate('event_datetime', '>=', $filters->get('sinceDate'));
        }

        if ($request->filled('heatmap.untilDate')) {
            $coords->whereDate('event_datetime', '<=', $filters->get('untilDate'));
        }

        if ($request->filled('heatmap.sinceTime')) {
            $coords->whereTime('event_datetime', '>=', $filters->get('sinceTime'));
        }

        if ($request->filled('heatmap.untilTime')) {
            $coords->whereTime('event_datetime', '<=', $filters->get('untilTime'));
        }

        if ($request->filled('heatmap.types') && count($filters->get('types', [])) > 0) {
            $coords->whereIn('report_class', $filters->get('types'));
        }

        if ($request->filled('heatmap.natures') && count($filters->get('natures', [])) > 0) {
            $coords->whereIn('nature', $filters->get('natures'));
        }

        return $coords;
    }
}
