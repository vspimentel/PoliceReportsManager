<?php

namespace App\Utils\Person;

use App\Models\Report;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;


class ReadUtils
{
    public static function filterPeople($reports, Request $request)
    {
        $reports->where('deleted', false);

        if ($request->filled('prompt')) {
            $reports->where('name', 'like', "%{$request->prompt}%")
                ->orWhere('ci', 'like', "%{$request->prompt}%")
                ->orWhere('occupation', 'like', "%{$request->prompt}%")
                ->orWhere('nationality', 'like', "%{$request->prompt}%");
        }

        if ($request->filled('age')) {
            $reports->whereRaw('EXTRACT(YEAR FROM AGE(CURRENT_DATE, birthday)) >= ?', [$request->age[0]]);
            $reports->whereRaw('EXTRACT(YEAR FROM AGE(CURRENT_DATE, birthday)) <= ?', [$request->age[1]]);
        }

        if ($request->filled('sex') && $request->sex !== 'AMBOS') {
            $reports->where('sex', $request->sex);
        }

        return $reports;
    }

    public static function joinWithCount($people)
    {
        $allReports = null;
        foreach (Report::REPORT_COMPLEMENTS as $complement) {

            $reports = DB::table($complement['relation_table'])
                ->select('person_id', 'deleted')
                ->join($complement['table'], "{$complement['table']}.id", '=', "{$complement['relation_table']}.{$complement['relation_id']}")
                ->join('reports', 'reports.id', '=', "{$complement['table']}.report_id");

            if ($allReports) {
                $allReports->unionAll($reports);
            } else {
                $allReports = $reports;
            }
        }

        $complements = DB::table(DB::raw("({$allReports->toSql()}) as reports_count"))
            ->select('person_id', DB::raw('COUNT(*) as reports'))
            ->where('deleted', false)
            ->groupBy('person_id');

        $people->joinSub($complements, 'reports_count', function (JoinClause $join) {
            $join->on('people.id', '=', 'reports_count.person_id');
        });

        return $people;
    }
}
