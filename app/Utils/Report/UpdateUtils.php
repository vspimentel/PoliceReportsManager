<?php

namespace App\Utils\Report;

use App\Helpers\FileTracker;
use App\Http\Services\FELCCComplementService;
use App\Http\Services\FELCVComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;
use Illuminate\Support\Collection;

class UpdateUtils
{


    public static function updateImages(Report $report, array $images)
    {
        try {
            $new = [];
            foreach ($images as $image) {
                $image = collect($image);
                if ($image->get('type') === 'existing') {
                    $new[] = $image->toArray();
                } else {
                    $path = CommonUtils::saveFile($image->get('file'));
                    $filename = basename($path);
                    $size = getimagesize($path);
                    $new[] = [
                        'filename' => $filename,
                        'width' => $size[0],
                        'height' => $size[1],
                    ];
                }
            }
            foreach ($report->images as $image) {
                if (!in_array($image->filename, array_column($new, 'filename')))
                    FileTracker::addToDelete("database/{$image->filename}");
            }
            $report->images()->delete();
            $report->images()->createMany($new);
        } catch (Exception $e) {
            throw $e;
        }
    }


    public static function updateRelatedReports(Report $report, array $relatedReports)
    {
        try {
            $report->childReports()->detach();
            $report->parentReports()->detach();
            CreateUtils::createRelatedReports($report, $relatedReports);
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function updateComplement(Report $report, Collection $complement)
    {
        try {
            match ($report->report_class) {
                'felcc' => FELCCComplementService::updateFELCCComplement($report, $complement),
                'felcv' => FELCVComplementService::updateFELCVComplement($report, $complement),
                default => throw new Exception('Tipo de denuncia no existente.')
            };
        } catch (Exception $e) {
            throw $e;
        }
    }
}
