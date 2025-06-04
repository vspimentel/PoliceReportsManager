<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Services\ReportService;
use App\Models\Report;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $reports = ReportService::getIndexReports($request);
        $coords = ReportService::getMapReports($request);

        return Inertia::render('reports/index', [
            'reports' => $reports,
            'coords' => $coords,
            'filters' => $request->all(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('reports/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $report = new Report();
        $report->fill($request->all());

        $report->user_id = auth()->id();

        $report->save();

        if ($request->has('complement')) {
            $report->complement()->create($request->input('complement'));
        }

        if ($request->has('images')) {
            $report->images()->createMany($request->input('images'));
        }

        if ($request->has('related_reports')) {
            $report->relatedReports()->sync($request->input('related_reports'));
        }

        return redirect()->route('reports.index')->with('success', 'Report created successfully.');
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
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Report $report)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Report $report)
    {
        //
    }
}
