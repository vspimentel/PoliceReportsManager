<?php

namespace App\Utils\Person;

use App\Models\Report;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;

class ReadUtils
{
    public static function joinWithCount($people)
    {
        $complements = null;
        foreach (Report::REPORT_RELATION_TABLES as $table) {
            $complement = DB::table($table)
                ->select('person_id');
            if ($complements) {
                $complements->unionAll($complement);
            } else {
                $complements = $complement;
            }
        }

        $complements = DB::table(DB::raw("({$complements->toSql()}) as reports_count"))
            ->select('person_id', DB::raw('COUNT(*) as reports'))
            ->groupBy('person_id');

        $people->joinSub($complements, 'reports_count', function (JoinClause $join) {
            $join->on('people.id', '=', 'reports_count.person_id');
        });

        return $people;
    }
}
