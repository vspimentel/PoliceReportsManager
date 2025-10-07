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
        if (empty($ci)) return null;

        $pivot = $role == 'VICTIMA' ? [
            'role' => 'VICTIMA',
            'temperance' => $row[31] ? FELCCComplement::normalizeTemperance($row[31]) : null,
            'victim_relation' => $row[34],
            'legal_status' => null,
            'alias' => null,
            'modus_operandi' => null,
        ] : [
            'role' => 'SINDICADO',
            'temperance' => $row[44] ? FELCCComplement::normalizeTemperance($row[44]) : null,
            'victim_relation' => null,
            'legal_status' => $row[46],
            'alias' => $row[37],
            'modus_operandi' => $row[48],
        ];

        $age = $role == 'VICTIMA' ? $row[27] : $row[40];
        $birthday = $role == 'VICTIMA'
            ? ($row[27] != '' ? now()->subYears((int)$age)->format('Y-m-d') : null)
            : ($row[40] != '' ? now()->subYears((int)$age)->format('Y-m-d') : null);

        $isDisabled = $row[33] !== null && $row[33] !== 'NINGUNO' ? true : false;
        $isMilitary = $row[49] !== null ? true : false;

        $data = $role == 'VICTIMA' ? [
            "ci" => $ci,
            "photo" => null,
            "name" => $row[24],
            "sex" => $row[25] ? Person::normalizeSex($row[25]) : null,
            "birthday" => $birthday,
            "nationality" => $row[29],
            "civil_status" => $row[30] ? Person::normalizeCivilStatus($row[30]) : null,
            "education" => null,
            "occupation" => $row[32],
            "is_disabled" => $isDisabled,
            "disability" => $isDisabled ? $row[33] : 'NINGUNA',
            "is_anonymous" => false,
            "is_military" => false,
            "grade" => null,
            "military_branch" => null,
            "military_unit" => null,
        ] : [
            "ci" => $ci,
            "photo" => null,
            "name" => $row[35],
            "sex" => $row[38] ? Person::normalizeSex($row[38]) : null,
            "birthday" => $birthday,
            "nationality" => $row[42],
            "civil_status" => $row[43] ? Person::normalizeCivilStatus($row[43]) : null,
            "education" => null,
            "occupation" => $row[45],
            "is_disabled" => false,
            "disability" => 'NINGUNA',
            "is_anonymous" => false,
            "is_military" => $isMilitary,
            "grade" => $isMilitary ? $row[49] : null,
            "military_branch" => $isMilitary ? ($row[50] ? Person::normalizeBranch($row[50]) : null) : null,
            "military_unit" => $isMilitary ? $row[51] : null,
        ];

        $person = Person::where('ci', $ci)->first();
        if ($person) $person->update($data);
        else $person = Person::create($data);

        $complement->people()->attach($person->id, $pivot);
        $pivot = FELCCComplementPerson::where(['person_id' => $person->id])
            ->where('felcc_complement_id', $complement->id)
            ->first();
        $pivot->snapshot()->create($data);
        return $person;
    }
}
