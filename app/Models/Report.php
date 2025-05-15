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

    public const  REPORT_CLASSES = [
        FELCCComplement::class,
        FELCVComplement::class,
    ];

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
        switch ($this->attributes['report_class']) {
            case 'felcv_report':
                return $this->felcvComplement();
            case 'felcc_report':
                return $this->felccComplement();
        }
    }
}
