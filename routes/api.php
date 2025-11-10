<?php

use App\Http\Controllers\API\FELCCComplementsAPIController;
use App\Http\Controllers\API\FELCVComplementsAPIController;
use App\Http\Controllers\API\PeopleAPIController;
use App\Http\Controllers\API\RangesAPIController;
use App\Http\Controllers\API\ReportsAPIController;
use App\Http\Controllers\API\StatisticsAPIController;
use App\Http\Controllers\API\UsersAPIController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/reports', [ReportsAPIController::class, 'index']);

    Route::get('/people', [PeopleAPIController::class, 'index']);
    Route::get('/people/{ci}', [PeopleAPIController::class, 'show']);

    Route::get('/users', [UsersAPIController::class, 'index']);

    Route::get('/felcc-complements', [FELCCComplementsAPIController::class, 'index']);
    Route::get('/felcv-complements', [FELCVComplementsAPIController::class, 'index']);

    Route::get('/ranges', [RangesAPIController::class, 'index']);
    Route::get('/statistics', [StatisticsAPIController::class, 'index']);
});
