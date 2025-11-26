<?php

namespace App\Imports\FELCC;

use App\Models\FELCCComplement;
use App\Models\FELCCComplementPerson;
use App\Models\Person;

class PersonImport
{
    public static function createPerson(array $row, string $role, FELCCComplement $complement)
    {
        $ci = $role == 'VICTIMA' ? $row[28] : $row[41];
        if (!$ci) return null;

        $pivot = $role == 'VICTIMA' ? [
            'role' => 'VICTIMA',
            'temperance' => FELCCComplementPerson::normalizeTemperance($row[31]),
            'victim_relation' => $row[34],
        ] : [
            'role' => 'SINDICADO',
            'temperance' => FELCCComplementPerson::normalizeTemperance($row[44]),
            'legal_status' => $row[46],
            'alias' => $row[37],
            'modus_operandi' => $row[48],
        ];

        $age = $role == 'VICTIMA' ? $row[27] : $row[40];
        $birthday = $age ? now()->subYears((int)$age)->format('Y-m-d') : null;

        $isDisabled = $row[33] !== null && $row[33] !== 'NINGUNO';
        $isMilitary = $role == 'SINDICADO' && $row[49] !== null;

        $data = $role == 'VICTIMA' ? [
            "ci" => trim($ci),
            "name" => trim($row[24]),
            "sex" => Person::normalizeSex($row[25]),
            "birthday" => $birthday,
            "nationality" => $row[29],
            "civil_status" => Person::normalizeCivilStatus($row[30]),
            "occupation" => $row[32],
            "is_disabled" => $isDisabled,
            "disability" => $isDisabled ? $row[33] : 'NINGUNA',
            "is_anonymous" => false,
            "is_military" => false,
        ] : [
            "ci" => trim($ci),
            "name" => trim($row[35]),
            "sex" => Person::normalizeSex($row[38]),
            "birthday" => $birthday,
            "nationality" => $row[42],
            "civil_status" => Person::normalizeCivilStatus($row[43]),
            "occupation" => $row[45],
            "is_disabled" => false,
            "disability" => 'NINGUNA',
            "is_anonymous" => false,
            "is_military" => $isMilitary,
            "grade" => $isMilitary ? $row[49] : null,
            "military_branch" => $isMilitary ? Person::normalizeBranch($row[50]) : null,
            "military_unit" => $isMilitary ? $row[51] : null,
        ];

        $person = $ci !== null ? Person::updateOrCreate(['ci' => $ci], $data) : Person::create($data);
        $person->increment('snapshots');
        $complement->people()->attach($person->id, $pivot);
        $pivot = $complement->people()->wherePivot('person_id', $person->id)->first()->pivot;
        $pivot->snapshot()->create(['number' => $person->snapshots, ...$data]);
        return $person;
    }
}
