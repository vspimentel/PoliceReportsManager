<?php

namespace App\Utils\Report;

use App\Http\Services\FELCCComplementService;
use App\Http\Services\FELCVComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;

class CreateUtils
{
    public static function createImages(Report $report, array $images)
    {
        try {
            foreach ($images as $image) {
                $path = CommonUtils::saveFile($image['file']);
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
                if ($report->id > $relatedReport) {
                    $report->childReports()->attach($relatedReport);
                } else {
                    $report->parentReports()->attach($relatedReport);
                }
            }
        } catch (Exception $e) {
            throw $e;
        }
    }


    public static function createComplement(Report $report, array $complement)
    {
        try {
            switch ($report->report_class) {
                case 'felcc':
                    $complement = FELCCComplementService::createFELCCComplement($report, $complement);
                    break;
                case 'felcv':
                    $complement = FELCVComplementService::createFELCVComplement($report, $complement);
                    break;
                default:
                    throw new Exception('Tipo de reporte no existente.');
            }
        } catch (Exception $e) {
            throw $e;
        }
    }
}
