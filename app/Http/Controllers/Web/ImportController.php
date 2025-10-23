<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Imports\Imports;
use Exception;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ImportController extends Controller
{
    public function store(Request $request)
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
