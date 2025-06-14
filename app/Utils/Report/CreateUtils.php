<?php

namespace App\Utils\Report;

use App\Http\Services\FELCCComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;
use Illuminate\Validation\ValidationException;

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
            throw new Exception($e->getMessage());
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
            throw new Exception($e->getMessage());
        }
    }


    public static function createComplement(Report $report, array $complement)
    {
        try {
            switch ($report->report_class) {
                case 'felcc_report':
                    $complement = FELCCComplementService::createFELCCComplement($report, $complement);
                    break;
                case 'felcv_report':
                    break;
            }
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }
}
