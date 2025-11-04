<?php

namespace App\Utils\Report;

use App\Http\Services\FELCCComplementService;
use App\Http\Services\FELCVComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

class CreateUtils
{
    public static function createImages(Report $report, array $images)
    {
        try {
            foreach ($images as $image) {
                $image = collect($image);
                $path = CommonUtils::saveFile($image->get('file'));
                $filename = basename($path);
                $size = getimagesize($path);
                $image = $report->images()->create([
                    'filename' => $filename,
                    'width' => $size[0],
                    'height' => $size[1],
                ]);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }


    public static function createRelatedReports(Report $report, array $relatedReports)
    {
        try {
            foreach ($relatedReports as $relatedReport) {
                if ($report->id > $relatedReport) $report->childReports()->attach($relatedReport);
                else $report->parentReports()->attach($relatedReport);
            }
        } catch (Exception $e) {
            throw $e;
        }
    }


    public static function createComplement(Report $report, Collection $complement)
    {
        try {
            $complement = match ($report->report_unit) {
                'felcc' => FELCCComplementService::createFELCCComplement($complement),
                'felcv' => FELCVComplementService::createFELCVComplement($complement),
                default => throw new Exception('Tipo de denuncia no existente.'),
            };
            $report->complement()->associate($complement);
            $report->save();
            return $report;
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createLog(Request $request, Report $report)
    {
        try {
            $request = $request->all();
            Auth::user()->logs()->create([
                'action' => 'Registró la denuncia de la unidad ' . Report::REPORT_COMPLEMENTS[$report->report_unit]['name'] . ' con código ' . $report->report_code,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createImportLog(array $logs, string $unit)
    {
        try {
            Auth::user()->logs()->create([
                'action' => 'Importó ' . count($logs) . ' denuncias de la unidad ' . $unit,
                'description' => 'Códigos de denuncias importadas: ' . implode(', ', $logs),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
