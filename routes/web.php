<?php

use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\Web\PeopleController;
use App\Http\Controllers\Web\ReportsController;
use App\Http\Controllers\Web\StatisticsController;
use App\Http\Controllers\Web\ImportController;
use App\Http\Controllers\Web\UsersController;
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
            Route::get('/reports', 'index')->name('reports.index');
            Route::get('/report/create/{unit}', 'create')->name('reports.create');
            Route::get('/report/{report}', 'show')->name('reports.show');
            Route::post('/report', 'store')->name('reports.store');
            Route::get('/report/{report}/edit', 'edit')->name('reports.edit');
            Route::put('/report/{report}', 'update')->name('reports.update');
            Route::delete('/report/{report}', 'destroy')->name('reports.destroy');
        });

        Route::controller(ImportController::class)->group(function () {
            Route::post('/import', 'store')->name('reports.import');
        });

        Route::controller(PeopleController::class)->group(function () {
            Route::get('/people', 'index')->name('people.index');
            Route::get('/person/{person}', 'show')->name('people.show');
            Route::put('/person/{person}', 'update')->name('people.update');
        });

        Route::controller(StatisticsController::class)->group(function () {
            Route::get('/statistics', 'index')->name('statistics.index');
        });

        Route::controller(UsersController::class)->group(function () {
            Route::get('/users', 'index')->name('users.index');
            Route::get('/user/{user}', 'show')->name('users.show');
            Route::post('/user', 'store')->name('users.store');
        });
    }
);
