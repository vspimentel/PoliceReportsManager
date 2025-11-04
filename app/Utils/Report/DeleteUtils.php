<?php

namespace App\Utils\Report;


use App\Models\Report;
use Exception;
use Illuminate\Support\Facades\Auth;

class DeleteUtils
{
    public static function createLog(Report $report)
    {
        try {
            Auth::user()->logs()->create([
                'action' => 'Eliminó la denuncia de la unidad ' . Report::REPORT_COMPLEMENTS[$report->report_unit]['name'] . ' con código ' . $report->report_code,
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
