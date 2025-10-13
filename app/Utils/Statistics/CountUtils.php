<?php

namespace App\Utils\Statistics;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class CountUtils
{
    public static function filterCounts(Builder $counts, Request $request)
    {
        $filters = $request->input('counts', []);
        if ($request->filled('counts.since')) {
            $counts->where('event_datetime', '>=', $filters['since']);
        }

        if ($request->filled('counts.until')) {
            $counts->where('event_datetime', '<=', $filters['until']);
        }

        return $counts;
    }
}
