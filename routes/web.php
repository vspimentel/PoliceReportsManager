<?php

use App\Http\Controllers\Web\PeopleController;
use App\Http\Controllers\Web\ReportController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('reports.index');
});

Route::controller(ReportController::class)->group(function () {
    Route::get('/reports', 'index')->name('reports.index');
    Route::get('/report/create/{type}', 'create')->name('reports.create');
    Route::get('/report/{report}', 'show')->name('reports.show');
    Route::post('/report', 'store')->name('reports.store');
    Route::get('/report/{report}/edit', 'edit')->name('reports.edit');
    Route::put('/report/{report}', 'update')->name('reports.update');
    Route::delete('/report/{report}', 'destroy')->name('reports.destroy');
    Route::post('/report/import', 'import')->name('reports.import');
});

Route::controller(PeopleController::class)->group(function () {
    Route::get('/people', 'index')->name('people.index');
    Route::get('/person/{person}', 'show')->name('people.show');
    Route::put('/person/{person}', 'update')->name('people.update');
});

//CSRF Token (Delete later)
Route::get("/token", function () {
    return csrf_token();
});
