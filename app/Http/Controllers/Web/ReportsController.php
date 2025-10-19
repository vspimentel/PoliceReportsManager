<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\ReportService;
use App\Imports\Imports;
use App\Models\Report;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Exception;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;

class ReportsController extends Controller
{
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

    public function create(string $type)
    {
        return Inertia::render('reports/create', ['type' => $type]);
    }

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

    public function show(Report $report)
    {
        $report = ReportService::getReport($report);
        return Inertia::render('reports/show', [
            'report' => $report,
        ]);
    }

    public function edit(Report $report)
    {
        $report = ReportService::getReport($report);
        return Inertia::render('reports/edit', [
            '_report' => $report,
        ]);
    }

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

    //TODO: Create a different controller for this

    public function import(Request $request)
    {
        try {
            $type = $request->input('type');
            $import = new (Imports::CLASSES[$type])();
            Excel::import($import, request()->file('file'));
            $errors = $import->getErrors();
            return json_encode([
                'success' => true,
                'message' => 'Importación de denuncias finalizada',
                'errors' => $errors
            ]);
        } catch (Exception $e) {
            return json_encode([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => []
            ]);
        }
    }
}
