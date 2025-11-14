<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;
    protected $fillable = [
        "report_unit",
        "report_code",
        "register_datetime",
        "report_datetime",
        "event_datetime",
        "lng",
        "lat",
        "department",
        "province",
        "municipality",
        "zone",
        "street",
        "place",
        "district",
        "complainant_name",
        "unit",
        "report_type",
        "investigator",
        "area",
        "referral",
        "prosecutor",
        "observation",
        "deleted",
        "user_id",
    ];

    public const REPORT_COMPLEMENTS = [
        'felcc' => [
            'class' => FELCCComplement::class,
            'table' => 'felcc_complements',
            'people_relation_table' => 'felcc_complement_person',
            'people_relation_id' => 'felcc_complement_id',
            'name' => 'FELCC',
        ],

        'felcv' => [
            'class' => FELCVComplement::class,
            'table' => 'felcv_complements',
            'people_relation_table' => 'felcv_complement_person',
            'people_relation_id' => 'felcv_complement_id',
            'name' => 'FELCV',
        ]
    ];

    public static function validate(array $data, bool $update = false)
    {
        $rules = [
            'report_unit' => 'required|string|max:50',
            'report_code' => 'required|numeric|unique:reports,report_code' . ($update ? ",{$data['id']}" : ''),
            'register_datetime' => 'required|date',
            'report_datetime' => 'required|date',
            'event_datetime' => 'required|date',
            'lng' => 'required|numeric|between:-180,180',
            'lat' => 'required|numeric|between:-90,90',
            'department' => 'required|string|max:70',
            'province' => 'required|string|max:70',
            'municipality' => 'required|string|max:70',
            'zone' => 'nullable|string|max:70',
            'street' => 'nullable|string|max:70',
            'area' => 'required|in:URBANA,RURAL',
            'place' => 'nullable|string|max:70',
            'district' => 'nullable|string|max:20',
            'complainant_name' => 'nullable|string|max:150',
            'unit' => 'nullable|string|max:100',
            'report_type' => 'required|in:QUERELLA,ACCIÓN DIRECTA,DENUNCIA VERBAL O ESCRITA',
            'investigator' => 'nullable|string|max:150',
            'referral' => 'nullable|string|max:50',
            'prosecutor' => 'nullable|string|max:150',
            'observation' => 'nullable|string',
            'images' => 'nullable|array',
            'images.*' => 'nullable|array',
            'related_reports' => 'nullable|array',
            'related_reports.*' => 'exists:reports,id',
            'complement' => 'required|array',
        ];

        $attributes = [
            'report_unit' => 'unidad de la denuncia',
            'report_code' => 'código de denuncia',
            'register_datetime' => 'fecha y hora de registro',
            'report_datetime' => 'fecha y hora de la denuncia',
            'event_datetime' => 'fecha y hora del evento',
            'lng' => 'longitud',
            'lat' => 'latitud',
            'department' => 'departamento',
            'province' => 'provincia',
            'municipality' => 'municipio',
            'zone' => 'zona',
            'street' => 'calle',
            'area' => 'área',
            'place' => 'lugar',
            'complainant_name' => 'denunciante',
            'unit' => 'unidad operativa',
            'report_type' => 'tipo de denuncia',
            'investigator' => 'investigador',
            'referral' => 'remisión al caso',
            'prosecutor' => 'fiscal asignado',
            'observation' => 'observaciones',
            'images' => 'imágenes',
            'related_reports' => 'delitos conexos',
            'complement' => 'complemento',
        ];

        return collect(validator($data, $rules, [], $attributes)->validate());
    }

    public static function normalizeReportCode($code)
    {
        $code = trim($code);
        if (preg_match('/-(\d+)\.?$/', $code, $matches)) return $matches[1];
        return rtrim($code, '.');
    }

    public static function normalizeReportType(?string $reportType): string
    {
        if (!$reportType) return 'QUERELLA';

        $normalized = trim(strtoupper($reportType));

        if (preg_match('/\bQUERELLA\b/i', $normalized)) {
            return 'QUERELLA';
        } elseif (preg_match('/\bDIRECTA\b/i', $normalized)) {
            return 'ACCIÓN DIRECTA';
        } elseif (preg_match('/\bDENUNCIA\b/i', $normalized)) {
            return 'DENUNCIA VERBAL O ESCRITA';
        } else {
            return 'QUERELLA';
        }
    }

    protected static function booted()
    {
        static::deleting(fn($report) => $report->complement->delete());
    }

    public function images()
    {
        return $this->hasMany(Image::class);
    }

    public function childReports()
    {
        return $this->belongsToMany(
            Report::class,
            "report_report",
            "report1_id",
            "report2_id",
        );
    }

    public function parentReports()
    {
        return $this->belongsToMany(
            Report::class,
            "report_report",
            "report2_id",
            "report1_id",
        );
    }

    public function relatedReports()
    {
        $childReports = $this->childReports()->get();
        $parentReports = $this->parentReports()->get();
        return $parentReports->merge($childReports);
    }

    public function complement()
    {
        return $this->morphTo('complement');
    }

    public function temporaryPermission()
    {
        return $this->morphMany(TemporaryPermission::class, 'target');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getUnits()
    {
        return collect([$this->report_unit]);
    }
};
