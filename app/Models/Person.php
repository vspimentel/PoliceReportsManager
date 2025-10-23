<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Person extends Model
{
    protected $fillable = [
        "ci",
        "photo",
        "name",
        "sex",
        "birthday",
        "nationality",
        "civil_status",
        "education",
        "occupation",
        "is_disabled",
        "disability",
        "is_anonymous",
        "is_military",
        "grade",
        "military_branch",
        "military_unit",
    ];

    public static function validate(array $data, bool $update = false)
    {
        $rules = [
            'ci' => 'nullable|string|max:20|regex:/^\d{7,8}(-[A-Z]{2})?$/|unique:people,ci' . ($update ? ',' . $data['id'] : ''),
            'photo' => 'nullable|array',
            'name' => 'nullable|string|max:150',
            'sex' => 'nullable|in:HOMBRE,MUJER',
            'birthday' => 'nullable|date',
            'nationality' => 'nullable|string|max:50',
            'civil_status' => 'nullable|in:SOLTERO,CASADO,VIUDO,DIVORCIADO',
            'education' => 'nullable|string|max:50',
            'occupation' => 'nullable|string|max:50',
            'is_disabled' => 'boolean',
            'disability' => 'nullable|string|max:50',
            'is_anonymous' => 'boolean',
            'is_military' => 'boolean',
            'grade' => 'nullable|string|max:100',
            'military_branch' => 'nullable|in:EJÉRCITO,FUERZA AÉREA,ARMADA BOLIVIANA,POLICÍA BOLIVIANA',
            'military_unit' => 'nullable|string|max:100',
        ];

        $attributes = [
            'ci' => 'CI/Pasaporte',
            'photo' => 'Foto',
            'name' => 'Nombres y apellidos',
            'sex' => 'Sexo',
            'birthday' => 'Fecha de nacimiento',
            'nationality' => 'Nacionalidad',
            'civil_status' => 'Estado civil',
            'education' => 'Nivel de instrucción',
            'occupation' => 'Ocupación',
            'is_disabled' => 'Discapacitado',
            'disability' => 'Discapacidad',
            'is_anonymous' => 'Es anónimo',
            'is_military' => 'Perteneciente a las fuerzas armadas',
            'grade' => 'Grado jerárquico',
            'military_branch' => 'Fuerza militar',
            'military_unit' => 'Unidad donde trabaja',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public static function normalizeSex(string $sex): string
    {
        $normalized = trim(strtoupper($sex));

        if (in_array($normalized, ['HOMBRE', 'MASCULINO', 'M', 'VARON', 'VARÓN'])) {
            return 'HOMBRE';
        } elseif (in_array($normalized, ['MUJER', 'FEMENINO', 'F'])) {
            return 'MUJER';
        } else {
            return 'HOMBRE';
        }
    }

    public static function normalizeCivilStatus(string $civilStatus): string
    {
        $normalized = trim(strtoupper($civilStatus));

        if (preg_match('/\bSOLTER(O|A)\b/i', $normalized)) {
            return 'SOLTERO';
        } elseif (preg_match('/\bCASAD(O|A)\b/i', $normalized)) {
            return 'CASADO';
        } elseif (preg_match('/\bVIUD(O|A)\b/i', $normalized)) {
            return 'VIUDO';
        } elseif (preg_match('/\bDIVORCIAD(O|A)\b/i', $normalized)) {
            return 'DIVORCIADO';
        } else {
            return 'SOLTERO';
        }
    }

    public static function normalizeBranch(string $branch): string
    {
        $normalized = trim(strtoupper($branch));

        if (preg_match('/\bEJ(E|É)RCITO\b/i', $normalized)) {
            return 'EJÉRCITO';
        } elseif (preg_match('/\bFUERZA A(E|É)REA\b/i', $normalized)) {
            return 'FUERZA AÉREA';
        } elseif (preg_match('/\bARMADA BOLIVIANA\b/i', $normalized)) {
            return 'ARMADA BOLIVIANA';
        } elseif (preg_match('/\bPOLIC(I|Í)A BOLIVIANA\b/i', $normalized)) {
            return 'POLICÍA BOLIVIANA';
        } else {
            return 'EJÉRCITO';
        }
    }

    public function temporaryPermission()
    {
        return $this->morphMany(TemporaryPermission::class, 'target')->where('expires_at', '>', now());
    }

    public function felcvComplements()
    {
        return $this->belongsToMany(FELCVComplement::class, 'felcv_complement_person', 'person_id', 'felcv_complement_id')
            ->using(FELCVComplementPerson::class)->withPivot(FELCVComplementPerson::attributes);
    }

    public function felccComplements()
    {
        return $this->belongsToMany(FELCCComplement::class, 'felcc_complement_person', 'person_id', 'felcc_complement_id')
            ->using(FELCCComplementPerson::class)->withPivot(FELCCComplementPerson::attributes);
    }

    public function complements()
    {
        $felcv = $this->felcvComplements()->get();
        $felcc = $this->felccComplements()->get();
        return collect($felcv->merge($felcc));
    }

    public function reports()
    {
        $reports = $this->complements()->map(fn($complement) => $complement->report);
        return collect($reports);
    }

    public function getUnits(): array
    {
        return $this->reports()->pluck('report_unit')->unique()->values()->all();
    }
}
