<?php

namespace App\Utils\Report;

use App\Helpers\FileTracker;
use App\Http\Services\FELCCComplementService;
use App\Http\Services\FELCVComplementService;
use App\Utils\CommonUtils;
use App\Models\Report;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

class UpdateUtils
{


    public static function updateImages(Report $report, array $images)
    {
        try {
            $new = new Collection();
            foreach ($images as $image) {
                $image = collect($image);
                if ($image->get('type') === 'existing') {
                    $new->push($image->all());
                } else {
                    $path = CommonUtils::saveFile($image->get('file'));
                    $filename = basename($path);
                    $size = getimagesize($path);
                    $new->push([
                        'filename' => $filename,
                        'width' => $size[0],
                        'height' => $size[1],
                    ]);
                }
            }
            foreach ($report->images as $image) {
                if (!$new->pluck('filename')->contains($image->filename))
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
            match ($report->report_unit) {
                'felcc' => FELCCComplementService::updateFELCCComplement($report, $complement),
                'felcv' => FELCVComplementService::updateFELCVComplement($report, $complement),
                default => throw new Exception('Tipo de denuncia no existente.')
            };
        } catch (Exception $e) {
            throw $e;
        }
    }

    public static function createLog(Request $request, Report $report)
    {
        try {
            $request = $request->except(['_method']);
            Auth::user()->logs()->create([
                'action' => 'Actualizó los datos de la denuncia de la unidad ' . Report::REPORT_COMPLEMENTS[$report->report_unit]['name'] . ' con código ' . $report->report_code,
                'description' => 'Datos: ' . json_encode($request),
            ]);
        } catch (Exception $e) {
            throw $e;
        }
    }
}
