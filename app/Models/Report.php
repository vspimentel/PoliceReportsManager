<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    protected $fillable = [
        "report_code",
        "report_class",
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

    public const REPORT_CLASSES = [
        FELCCComplement::class,
        FELCVComplement::class,
    ];

    public static function validate(array $data)
    {
        $rules = [
            'report_code' => 'required|string|max:50|unique:reports,report_code',
            'report_class' => 'required|string|max:50',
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
            'area' => 'required|in:URBANO,RURAL',
            'place' => 'nullable|string|max:70',
            'complainant_name' => 'nullable|string|max:150',
            'unit' => 'nullable|string|max:100',
            'report_type' => 'required|in:QUERELLA,ACCIÓN DIRECTA,DENUNCIA VERBAL O ESCRITA',
            'investigator' => 'nullable|string|max:150',
            'referral' => 'nullable|string|max:50',
            'prosecutor' => 'nullable|string|max:150',
            'observation' => 'nullable|string',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,gif,svg',
            'related_reports' => 'nullable|array',
            'related_reports.*' => 'exists:reports,id',
            'complement' => 'required|array',
        ];
        return validator($data, $rules)->validate();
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

    public function felcvComplement()
    {
        return $this->hasOne(FELCVComplement::class);
    }

    public function felccComplement()
    {
        return $this->hasOne(FELCCComplement::class);
    }

    public function complement()
    {
        return match ($this->report_class) {
            'felcc_report' => $this->felccComplement(),
            'felcv_report' => $this->felcvComplement(),
            default => null,
        };
    }
}
