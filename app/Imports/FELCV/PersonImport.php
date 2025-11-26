<?php

namespace App\Imports\FELCV;

use App\Models\FELCVComplement;
use App\Models\FELCVComplementPerson;
use App\Models\Person;

class PersonImport
{
    public static function createPerson(array $row, string $role, FELCVComplement $complement)
    {
        $ci = $role == 'VICTIMA' ? $row[30] : $row[45];
        if (!$ci) return null;

        $name = $role == 'VICTIMA' ? $row[26] : $row[41];
        $isAnonymous = false;
        if ($role == 'VICTIMA' && (trim($ci) === 'RESERVA DE IDENTIDAD' || preg_match('/^([A-Z]\.)+$/', trim($name)))) {
            $ci = null;
            $isAnonymous = true;
        }

        $protectionGiven = preg_match('/\bS[IÍ]\b/i', $row[52]);

        $pivot = $role == 'VICTIMA' ? [
            'role' => 'VICTIMA',
            'temperance' => FELCVComplementPerson::normalizeTemperance($row[35]),
            'victim_relation' => $row[40],
            'days_off' => $row[37],
        ] : [
            'role' => 'SINDICADO',
            'temperance' => FELCVComplementPerson::normalizeTemperance($row[49]),
            'legal_status' => $row[51],
            'protection_given' =>  $protectionGiven,
            'cause' => $row[53],
            'instrument' => $row[54],
        ];

        $age = $role == 'VICTIMA' ? $row[29] : $row[42];
        $birthday = $age ? now()->subYears((int)$age)->format('Y-m-d') : null;

        $isDisabled = $role == 'VICTIMA' && $row[36] !== null && $row[36] !== 'SIN DISCAPACIDAD';
        $isMilitary = $role == 'SINDICADO' && $row[55] !== null;

        $data = $role == 'VICTIMA' ? [
            "ci" => $ci ? trim($ci) : null,
            "name" => trim($name),
            "sex" => Person::normalizeSex($row[27]),
            "birthday" => $birthday,
            "nationality" => $row[31],
            "civil_status" => Person::normalizeCivilStatus($row[32]),
            "education" => $row[34],
            "occupation" => $row[33],
            "is_disabled" => $isDisabled,
            "disability" => $isDisabled ? 'INDETERMINADA' : 'NINGUNA',
            "is_anonymous" => $isAnonymous,
            "is_military" => false,
        ] : [
            "ci" => $ci ? trim($ci) : null,
            "name" => trim($name),
            "sex" => Person::normalizeSex($row[43]),
            "birthday" => $birthday,
            "nationality" => $row[50],
            "civil_status" => Person::normalizeCivilStatus($row[46]),
            "education" => $row[48],
            "occupation" => $row[47],
            "is_disabled" => false,
            "disability" => 'NINGUNA',
            "is_anonymous" => false,
            "is_military" => $isMilitary,
            "grade" => $isMilitary ? $row[55] : null,
            "military_branch" => $isMilitary ? Person::normalizeBranch($row[56]) : null,
            "military_unit" => $isMilitary ? $row[57] : null,
        ];

        $person = $ci !== null ? Person::updateOrCreate(['ci' => $ci], $data) : Person::create($data);
        $person->increment('snapshots');
        $complement->people()->attach($person->id, $pivot);
        $pivot = $complement->people()->wherePivot('person_id', $person->id)->first()->pivot;
        $pivot->snapshot()->create(['number' => $person->snapshots, ...$data]);
        return $person;
    }
}
