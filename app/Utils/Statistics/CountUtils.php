<?php

namespace App\Utils\Statistics;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class CountUtils
{
    public static function filterCounts(Builder $counts, Request $request)
    {
        $filters = collect($request->input('counts', []));

        if ($request->filled('counts.since')) {
            $counts->whereDate('event_datetime', '>=', $filters->get('since'));
        }

        if ($request->filled('counts.until')) {
            $counts->whereDate('event_datetime', '<=', $filters->get('until'));
        }

        return $counts;
    }
}
