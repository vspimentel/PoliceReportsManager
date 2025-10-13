<?php

namespace App\Utils\Report;

use App\Models\Report;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;

class ReadUtils
{
    public static function joinWithComplements($reports, array $cols)
    {
        $complements = null;
        foreach (Report::REPORT_COMPLEMENTS as $complement) {
            $complement = $complement['class']::query()->select('id', ...$cols);
            if ($complements) {
                $complements->union($complement);
            } else {
                $complements = $complement;
            }
        }

        $reports->joinSub($complements, 'complements', function (JoinClause $join) {
            $join->on('reports.complement_id', '=', 'complements.id');
        });

        return $reports;
    }

    public static function filterReports($reports, Request $request)
    {
        $reports->where('deleted', false);

        if ($request->filled('prompt')) {
            $reports->where('report_code', 'like', "%{$request->prompt}%")
                ->orWhere('department', 'like', "%{$request->prompt}%")
                ->orWhere('municipality', 'like', "%{$request->prompt}%")
                ->orWhere('street', 'like', "%{$request->prompt}%")
                ->orWhere('nature', 'like', "%{$request->prompt}%");
        }

        if ($request->filled('since')) {
            $reports->where('event_datetime', '>=', $request->since);
        }

        if ($request->filled('until')) {
            $reports->where('event_datetime', '<=', $request->until);
        }

        if ($request->filled('types')) {
            $reports->whereIn('report_class', $request->types);
        }

        return $reports;
    }
}
