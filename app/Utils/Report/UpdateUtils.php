<?php

namespace App\Utils\Report;

use App\Helpers\FileTracker;
use App\Http\Services\FELCCComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;
use Illuminate\Validation\ValidationException;

class UpdateUtils
{


    public static function updateImages(Report $report, array $_images)
    {
        try {
            $images = [];
            foreach ($_images as $image) {
                if ($image['type'] === 'existing') {
                    $images[] = $image;
                } else {
                    $path = CommonUtils::saveFile($image['file']);
                    $filename = basename($path);
                    $size = getimagesize($path);
                    $images[] = [
                        'filename' => $filename,
                        'width' => $size[0],
                        'height' => $size[1],
                    ];
                }
            }
            foreach ($report->images as $image) {
                if (!in_array($image->filename, array_column($images, 'filename'))) {
                    FileTracker::addToDelete("database/{$image->filename}");
                }
            }
            $report->images()->delete();
            $report->images()->createMany($images);
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }


    public static function updateRelatedReports(Report $report, array $relatedReports)
    {
        try {
            $report->childReports()->detach();
            $report->parentReports()->detach();
            CreateUtils::createRelatedReports($report, $relatedReports);
        } catch (Exception $e) {
            throw new Exception($e->getMessage());
        }
    }

    public static function updateComplement(Report $report, array $complement)
    {
        try {
            switch ($report->report_class) {
                case 'felcc_report':
                    $complement = FELCCComplementService::updateFELCCComplement($report, $complement);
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
