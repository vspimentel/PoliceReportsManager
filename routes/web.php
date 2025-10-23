<?php

use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\Web\PeopleController;
use App\Http\Controllers\Web\ReportsController;
use App\Http\Controllers\Web\StatisticsController;
use App\Http\Controllers\Web\ImportController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    if (!Auth::check()) return redirect()->route('login');
    return redirect()->route('reports.index');
});

//TODO: CSRF Token (Delete later)
Route::get("/token", fn() => csrf_token());

Route::controller(SessionController::class)->group(function () {
    Route::get('/login', 'index')->name('login');
    Route::post('/login', 'store')->name('auth');
    Route::middleware('auth')->group(function () {
        Route::post('/logout', 'destroy')->name('logout');
    });
});
Route::middleware('auth')->group(
    function () {
        Route::controller(ReportsController::class)->group(function () {
            Route::get('/reports', 'index')->name('reports.index')->middleware('hasPermissionTo:reports.view');
            Route::get('/report/create/{type}', 'create')->name('reports.create')->middleware('hasPermissionTo:reports.create');
            Route::get('/report/{report}', 'show')->name('reports.show')->middleware('hasPermissionTo:reports.view');
            Route::post('/report', 'store')->name('reports.store')->middleware('hasPermissionTo:reports.create');
            Route::get('/report/{report}/edit', 'edit')->name('reports.edit')->middleware('hasPermissionTo:reports.edit');
            Route::put('/report/{report}', 'update')->name('reports.update')->middleware('hasPermissionTo:reports.edit');
            Route::delete('/report/{report}', 'destroy')->name('reports.destroy')->middleware('hasPermissionTo:reports.delete');
        });

        Route::controller(PeopleController::class)->group(function () {
            Route::get('/people', 'index')->name('people.index')->middleware('hasPermissionTo:people.view');
            Route::get('/person/{person}', 'show')->name('people.show')->middleware('hasPermissionTo:people.view');
            Route::put('/person/{person}', 'update')->name('people.update')->middleware('hasPermissionTo:people.edit');
        });

        Route::controller(StatisticsController::class)->group(function () {
            Route::get('/statistics', 'index')->name('statistics.index')->middleware('hasPermissionTo:statistics.view');
        });

        Route::controller(ImportController::class)->group(function () {
            Route::post('/import', 'store')->name('reports.import')->middleware('hasPermissionTo:reports.create');
        });
    }
);
