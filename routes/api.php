<?php

use App\Http\Controllers\API\FELCCComplementAPIController;
use App\Http\Controllers\API\FELCVComplementAPIController;
use App\Http\Controllers\API\PeopleAPIController;
use App\Http\Controllers\API\ReportAPIController;
use Illuminate\Support\Facades\Route;

Route::get('/reports', [ReportAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/people', [PeopleAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/people/{ci}', [PeopleAPIController::class, 'show']); //->middleware('auth:sanctum');
Route::get('/felcc-complements', [FELCCComplementAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/felcv-complements', [FELCVComplementAPIController::class, 'index']);//->middleware('auth:sanctum');
