<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    protected $fillable = [
        "report_code",
        "report_class",
        "register_date",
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
