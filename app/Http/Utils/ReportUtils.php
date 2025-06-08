<?php

namespace App\Http\Utils;

use App\Http\Services\FELCCComplementService;
use App\Models\Report;
use Exception;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReportUtils
{
    public static function joinWithComplements($reports, $cols)
    {
        $complements = null;
        foreach (Report::REPORT_CLASSES as $complementClass) {
            $complement = $complementClass::query()->select('report_id', ...$cols);
            if ($complements) {
                $complements->union($complement);
            } else {
                $complements = $complement;
            }
        }

        $reports->joinSub($complements, 'complements', function (JoinClause $join) {
            $join->on('reports.id', '=', 'complements.report_id');
        });

        return $reports;
    }

    public static function filterReports($reports, Request $request)
    {

        if ($request->filled('prompt')) {
            $reports->where('report_code', 'like', "%{$request->prompt}%")
                ->orWhere('department', 'like', "%{$request->prompt}%")
                ->orWhere('municipality', 'like', "%{$request->prompt}%")
                ->orWhere('street', 'like', "%{$request->prompt}%")
                ->orWhere('nature', 'like', "%{$request->prompt}%");
        }

        if ($request->filled('since')) {
            $reports->where('event_datetime', '>=', $request->since);
        }

        if ($request->filled('until')) {
            $reports->where('event_datetime', '<=', $request->until);
        }

        if ($request->filled('types')) {
            $reports->whereIn('report_class', $request->types);
        }

        return $reports;
    }

    public static function createImages(Report $report, array $images)
    {
        try {
            foreach ($images as $image) {
                $path = CommonUtils::saveFile($image->file);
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
            $report->images()->delete();
            $report->images()->createMany($images);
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

    public static function updateRelatedReports(Report $report, array $relatedReports)
    {
        try {
            $report->childReports()->detach();
            $report->parentReports()->detach();
            self::createRelatedReports($report, $relatedReports);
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
            throw new Exception('Error creating report: ' . $e->getMessage());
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
            throw new Exception('Error updating report: ' . $e->getMessage());
        }
    }
}
