<?php

namespace App\Utils\Person;

use App\Models\Report;
use App\Models\User;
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
        $people->where('reports', '>', 0)
            ->where('is_anonymous', false);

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

    public static function filterAuthorizedPeople(Builder $people): Builder
    {
        $user = Auth::user();
        assert($user instanceof User || $user === null);

        $allowedUnits = $user ? $user->hasPermissionToIn('people.view') : [];

        $temporaryPermissions = $user ? $user->activeTemporaryPermissions()->get() : collect();
        $allowedPeople = $temporaryPermissions->filter(fn($p) => $p->permission->name == 'people.view')
            ->map(fn($p) => $p->target_id)->toArray();

        if (!in_array('central', $allowedUnits)) {
            $people->join('person_units', 'people.id', '=', 'person_units.person_id')
                ->whereIn('person_units.unit', $allowedUnits)->distinct();
        }

        if (!empty($allowedPeople)) {
            $people->orWhereIn('people.id', $allowedPeople);
        }

        return $people;
    }

    public static function filterAuthorizedReports(Collection $reports)
    {
        $user = Auth::user();
        assert($user instanceof User || $user === null);

        $allowedUnits = $user ? $user->hasPermissionToIn('reports.view') : [];

        $temporaryPermissions = $user ? $user->activeTemporaryPermissions()->get() : collect();
        $allowedReports = $temporaryPermissions->filter(fn($p) => $p->permission->name == 'reports.view')
            ->map(fn($p) => $p->target_id)->toArray();

        if (!empty($allowedUnits) && !in_array('central', $allowedUnits)) {
            $reports->whereIn('report_unit', $allowedUnits);
        }

        if (!empty($allowedReports)) {
            $reports->whereIn('reports.id', $allowedReports);
        }

        return $reports;
    }


    public static function joinWithCount($people)
    {
        $allReports = array_reduce(Report::REPORT_COMPLEMENTS, function ($acc, $complement) {
            $reports = DB::table($complement['people_relation_table'])
                ->select('person_id', 'deleted')
                ->join($complement['table'], "{$complement['table']}.id", '=', "{$complement['people_relation_table']}.{$complement['people_relation_id']}")
                ->join('reports', function ($join) use ($complement) {
                    $join->on('reports.complement_id', '=', "{$complement['table']}.id");
                    $join->where('reports.complement_type', '=', $complement['class']);
                });
            return $acc ? $acc->unionAll($reports) : $reports;
        }, null);

        $complements = DB::query()
            ->fromSub($allReports, 'reports_count')
            ->select('person_id', DB::raw('COUNT(*) as reports'))
            ->where('deleted', false)
            ->groupBy('person_id');

        $people->joinSub($complements, 'reports_count', function (JoinClause $join) {
            $join->on('people.id', '=', 'reports_count.person_id');
        });

        return $people;
    }
}
