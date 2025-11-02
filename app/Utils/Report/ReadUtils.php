<?php

namespace App\Utils\Report;

use App\Models\Report;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ReadUtils
{
    public static function joinWithComplements(Builder $reports, array $cols)
    {
        $complements = array_reduce(Report::REPORT_COMPLEMENTS, function ($acc, $complement) use ($cols) {
            $complement = $complement['class']::query()->select('id', ...$cols)->addSelect(DB::raw("'{$complement['class']}' as type"));
            return $acc ? $acc->union($complement) : $complement;
        }, null);

        $reports->joinSub($complements, 'complements', function (JoinClause $join) {
            $join->on('reports.complement_id', '=', 'complements.id')
                ->on('reports.complement_type', '=', 'complements.type');
        });

        return $reports;
    }

    public static function filterAuthorizedReports(Builder $reports)
    {
        $user = Auth::user();
        $allowedUnits = $user ? $user->hasPermissionToIn('reports.view') : [];

        if (!empty($allowedUnits) && !in_array('central', $allowedUnits)) {
            $reports->whereIn('report_unit', $allowedUnits);
        }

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

        if ($request->filled('units')) {
            $reports->whereIn('report_unit', $request->units);
        }

        return $reports;
    }
}
