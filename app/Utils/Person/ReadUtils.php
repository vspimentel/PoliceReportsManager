<?php

namespace App\Utils\Person;

use App\Models\Report;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

class ReadUtils
{
    public static function filterPeople($people, Request $request)
    {
        if ($request->filled('prompt'))
            $people->where('name', 'like', "%{$request->prompt}%")
                ->orWhere('ci', 'like', "%{$request->prompt}%")
                ->orWhere('occupation', 'like', "%{$request->prompt}%")
                ->orWhere('nationality', 'like', "%{$request->prompt}%");

        if ($request->filled('age')) {
            $people->whereRaw('EXTRACT(YEAR FROM AGE(CURRENT_DATE, birthday)) >= ?', [$request->age[0]]);
            $people->whereRaw('EXTRACT(YEAR FROM AGE(CURRENT_DATE, birthday)) <= ?', [$request->age[1]]);
        }

        if ($request->filled('sex') && $request->sex !== 'AMBOS') {
            $people->where('sex', $request->sex);
        }

        return $people;
    }

    public static function filterAuthorizedPeople(Builder $people)
    {
        $allowedUnits = Auth::user()->hasPermissionToIn('people.view');

        if (!in_array('central', $allowedUnits)) {
            $people->join('person_units', 'people.id', '=', 'person_units.person_id')
                ->whereIn('person_units.unit', $allowedUnits)
                ->distinct();
        }

        return $people;
    }

    public static function filterAuthorizedReports(Collection $reports)
    {
        $allowedUnits = Auth::user()->hasPermissionToIn('reports.view');

        if (!in_array('central', $allowedUnits)) {
            $reports->whereIn('report_unit', $allowedUnits);
        }

        return $reports;
    }


    public static function joinWithCount($people)
    {
        $allReports = array_reduce(Report::REPORT_COMPLEMENTS, function ($acc, $complement) {
            $reports = DB::table($complement['people_relation_table'])
                ->select('person_id', 'deleted')
                ->join($complement['table'], "{$complement['table']}.id", '=', "{$complement['people_relation_table']}.{$complement['people_relation_id']}")
                ->join('reports', 'reports.complement_id', '=', "{$complement['table']}.id");
            return $acc ? $acc->unionAll($reports) : $reports;
        }, null);

        $complements = DB::table(DB::raw("({$allReports?->toSql()}) as reports_count"))
            ->select('person_id', DB::raw('COUNT(*) as reports'))
            ->where('deleted', false)
            ->groupBy('person_id');

        $people->joinSub($complements, 'reports_count', function (JoinClause $join) {
            $join->on('people.id', '=', 'reports_count.person_id');
        });

        return $people;
    }
}
