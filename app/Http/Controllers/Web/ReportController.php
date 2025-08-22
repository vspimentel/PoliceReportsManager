<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\ReportService;
use App\Imports\FELCC\FELCCReportImport;
use App\Models\Report;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Exception;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $reports = ReportService::getIndexReports($request);
        $coords = ReportService::getMapReports();

        return Inertia::render('reports/index', [
            'reports' => $reports,
            'coords' => $coords,
            'filters' => $request->all(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(string $type)
    {
        return Inertia::render('reports/create', ['type' => $type]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            $report = ReportService::createReport($request);
            DB::commit();
            FileTracker::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('reports.show', $report->id)->with('success', 'Denuncia registrada correctamente.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Report $report)
    {
        $report['complement'] = $report->complement;
        $report['complement']['people'] = $report->complement->people;
        $report['images'] = $report->images;
        $report['related_reports'] = $report->relatedReports();
        $report['properties'] = $report->complement->properties;
        foreach ($report['related_reports'] as $relatedReport) {
            $relatedReport['complement'] = $relatedReport->complement;
        }

        return Inertia::render('reports/show', [
            'report' => $report,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Report $report)
    {
        $report['complement'] = $report->complement;
        $report['complement']['people'] = $report->complement->people;
        $report['images'] = $report->images;
        $report['related_reports'] = $report->relatedReports();
        $report['properties'] = $report->complement->properties;
        foreach ($report['related_reports'] as $relatedReport) {
            $relatedReport['complement'] = $relatedReport->complement;
        }

        return Inertia::render('reports/edit', [
            '_report' => $report,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Report $report)
    {
        DB::beginTransaction();
        try {
            $report = ReportService::updateReport($request, $report);
            DB::commit();
            FileTracker::commit();
        } catch (ValidationException $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors($e->errors());
        } catch (Exception $e) {
            DB::rollback();
            FileTracker::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('reports.show', $report->id)->with('success', 'Denuncia actualizada correctamente.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Report $report)
    {
        DB::beginTransaction();
        try {
            ReportService::deleteReport($report);
            DB::commit();
        } catch (Exception $e) {
            DB::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('reports.index')->with('success', 'Denuncia eliminada correctamente.');
    }

    public function import(Request $request)
    {
        $type = $request->input('type');
        switch ($type) {
            case 'felcc':
                $import = new FELCCReportImport;
                break;
            case 'felcv':
                //$import = new FELCVReportImport;
                break;
        }
        Excel::import($import, request()->file('file'));
        $errors = $import->getErrors();
        return json_encode([
            'success' => true,
            'message' => 'Importación de denuncias finalizada',
            'errors' => $errors
        ]);
    }
}
