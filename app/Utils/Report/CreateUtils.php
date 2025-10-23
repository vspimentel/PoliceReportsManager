<?php

namespace App\Utils\Report;

use App\Http\Services\FELCCComplementService;
use App\Http\Services\FELCVComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use App\Models\Unit;
use Exception;
use Illuminate\Support\Collection;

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
                'felcc' => FELCCComplementService::createFELCCComplement($report, $complement),
                'felcv' => FELCVComplementService::createFELCVComplement($report, $complement),
                default => throw new Exception('Tipo de denuncia no existente.'),
            };
            $report->complement()->associate($complement);
            $report->save();
            return $report;
        } catch (Exception $e) {
            throw $e;
        }
    }
}
