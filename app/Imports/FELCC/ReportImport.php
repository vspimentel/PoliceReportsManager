<?php

namespace App\Imports\FELCC;

use App\Models\Report;

use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;

class ReportImport
{
    public static function createReport(array $row)
    {
        $eventDate = ExcelDate::excelToDateTimeObject($row[6])->format('Y-m-d');
        $eventTime = $row[7] ? ExcelDate::excelToDateTimeObject($row[7])->format('H:i:s') : '00:00:00';
        $eventDateTime = "$eventDate $eventTime";

        $report = [
            "report_code" => $row[2],
            "report_class" => 'felcc',
            "register_datetime" => now()->format('Y-m-d H:i:s'),
            "report_datetime" => ExcelDate::excelToDateTimeObject($row[5])->format('Y-m-d H:i:s'),
            "event_datetime" => $eventDateTime,
            "lng" => explode(',', $row[15])[1],
            "lat" => explode(',', $row[15])[0],
            "department" => $row[8],
            "province" => $row[9],
            "municipality"  => $row[10],
            "zone"  => $row[12],
            "street" => $row[13],
            "place" => $row[14],
            "district" => null,
            "complainant_name" => null,
            "unit" => $row[22],
            "report_type" => Report::normalizeReportType($row[23]),
            "investigator"  => $row[60],
            "area" => 'URBANO',
            "referral" => $row[61],
            "prosecutor" => $row[63],
            "observation" => $row[64],
            "user_id" => 1
        ];

        $report = new Report($report);
        $report->save();

        return $report;
    }
}
