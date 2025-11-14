<?php

namespace App\Http\Controllers\Web;

use App\Imports\Imports;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;
use App\Utils\Report\CreateUtils as ReportCreate;

class ImportController
{
    use AuthorizesRequests;

    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv',
            'unit' => 'required|string',
        ]);

        $this->authorize('importReports', $request->input('unit'));

        try {
            DB::connection()->disableQueryLog();

            $unit = $request->input('unit');
            $import = new (Imports::UNITS[$unit])();
            Excel::import($import, request()->file('file'));
            $errors = $import->getErrors();

            DB::connection()->enableQueryLog();

            ReportCreate::createImportLog($import->getLogs(), $unit);

            return response()->json([
                'success' => true,
                'message' => 'Importación de denuncias finalizada',
                'errors' => $errors
            ]);
        } catch (Exception $e) {
            DB::connection()->enableQueryLog();
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => []
            ]);
        }
    }
}
