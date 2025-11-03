<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Imports\Imports;
use Exception;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

//TODO: See if it's possible to make report imports in parallel
//TODO: Check why the hour is not Bolivian timezone

class ImportController extends Controller
{
    use AuthorizesRequests;

    public function store(Request $request)
    {
        $this->authorize('importReports', $request->input('unit'));
        try {
            $unit = $request->input('unit');
            $import = new (Imports::UNITS[$unit])();
            Excel::import($import, request()->file('file'));
            $errors = $import->getErrors();
            return response()->json([
                'success' => true,
                'message' => 'Importación de denuncias finalizada',
                'errors' => $errors
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => []
            ]);
        }
    }
}
