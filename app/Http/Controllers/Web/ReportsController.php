<?php

namespace App\Http\Controllers\Web;

use App\Helpers\FileTracker;
use App\Http\Controllers\Controller;
use App\Http\Services\ReportService;
use App\Models\Report;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Validation\ValidationException;
use App\Utils\Report\CreateUtils as ReportCreate;
use App\Utils\Report\UpdateUtils as ReportUpdate;
use App\Utils\Report\DeleteUtils as ReportDelete;

class ReportsController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $this->authorize('viewAny', Report::class);

        $reports = ReportService::getIndexReports($request);
        $coords = ReportService::getMapReports();

        return Inertia::render('reports/index', [
            'reports' => $reports,
            'coords' => $coords,
            'filters' => $request->all(),
        ]);
    }

    public function show(Report $report)
    {
        $this->authorize('view', $report);

        $report = ReportService::getReport($report);

        if (!$report) return redirect()->route('reports.index')->withErrors(['error' => 'La denuncia solicitada no existe o ha sido eliminada.']);

        return Inertia::render('reports/show', [
            'report' => $report,
        ]);
    }

    public function create(string $unit)
    {
        $this->authorize('create', [Report::class, $unit]);

        return Inertia::render('reports/create', ['unit' => $unit]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', [Report::class, $request->get('report_unit')]);

        DB::beginTransaction();
        try {
            $report = ReportService::createReport(collect($request->all()));
            ReportCreate::createLog($request, $report);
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

    public function edit(Report $report)
    {
        $this->authorize('update', $report);

        $report = ReportService::getReport($report);

        if (!$report) return redirect()->route('reports.index')->withErrors(['error' => 'La denuncia solicitada no existe o ha sido eliminada.']);

        return Inertia::render('reports/edit', [
            '_report' => $report,
        ]);
    }

    public function update(Request $request, Report $report)
    {
        $this->authorize('update', $report);

        DB::beginTransaction();
        try {
            $report = ReportService::updateReport(collect($request->all()), $report);
            ReportUpdate::createLog($request, $report);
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
        $this->authorize('delete', $report);

        DB::beginTransaction();
        try {
            ReportService::deleteReport($report);
            ReportDelete::createLog($report);
            DB::commit();
        } catch (Exception $e) {
            DB::rollback();
            return redirect()->back()->withErrors(['error' => $e->getMessage()]);
        }
        return redirect()->route('reports.index')->with('success', 'Denuncia eliminada correctamente.');
    }
}
