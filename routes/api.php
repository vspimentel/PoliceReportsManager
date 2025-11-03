<?php

use App\Http\Controllers\API\FELCCComplementsAPIController;
use App\Http\Controllers\API\FELCVComplementsAPIController;
use App\Http\Controllers\API\PeopleAPIController;
use App\Http\Controllers\API\RangesAPIController;
use App\Http\Controllers\API\ReportsAPIController;
use App\Http\Controllers\API\StatisticsAPIController;
use App\Http\Controllers\API\UsersAPIController;
use Illuminate\Support\Facades\Route;

Route::get('/reports', [ReportsAPIController::class, 'index']); //->middleware('auth:sanctum');

Route::get('/people', [PeopleAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/people/{ci}', [PeopleAPIController::class, 'show']); //->middleware('auth:sanctum');

Route::get('/users', [UsersAPIController::class, 'index']); //->middleware('auth:sanctum');

Route::get('/felcc-complements', [FELCCComplementsAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/felcv-complements', [FELCVComplementsAPIController::class, 'index']); //->middleware('auth:sanctum');

Route::get('/ranges', [RangesAPIController::class, 'index']); //->middleware('auth:sanctum');
Route::get('/statistics', [StatisticsAPIController::class, 'index']);//->middleware('auth:sanctum');
