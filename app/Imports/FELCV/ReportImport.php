<?php

namespace App\Imports\FELCV;

use App\Models\Report;
use Illuminate\Support\Facades\Auth;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;

class ReportImport
{
    public static function createReport(array $row)
    {
        $eventDate = ExcelDate::excelToDateTimeObject($row[6])->format('Y-m-d');
        $eventTime = $row[7] ? ExcelDate::excelToDateTimeObject($row[7])->format('H:i:s') : '00:00:00';
        $eventDateTime = "$eventDate $eventTime";
        $lng = explode(',', $row[15])[1];
        $lat = explode(',', $row[15])[0];

        $report = [
            "report_code" => Report::normalizeReportCode($row[2]),
            "report_unit" => 'felcv',
            "register_datetime" => now()->format('Y-m-d H:i:s'),
            "report_datetime" => ExcelDate::excelToDateTimeObject($row[5])->format('Y-m-d H:i:s'),
            "event_datetime" => $eventDateTime,
            "lng" => $lng,
            "lat" => $lat,
            "department" => $row[8],
            "province" => $row[9],
            "municipality"  => $row[10],
            "zone"  => $row[12],
            "street" => $row[13],
            "place" => $row[14],
            "complainant_name" => $row[23],
            "unit" => $row[24],
            "report_type" => Report::normalizeReportType($row[25]),
            "investigator"  => $row[62],
            "referral" => $row[63],
            "prosecutor" => $row[64],
            "observation" => $row[65],
        ];

        $report = new Report($report);
        $report->user()->associate(Auth::user());
        return $report;
    }
}
