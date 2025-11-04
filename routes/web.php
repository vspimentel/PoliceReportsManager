<?php

use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\Web\PeopleController;
use App\Http\Controllers\Web\ReportsController;
use App\Http\Controllers\Web\StatisticsController;
use App\Http\Controllers\Web\ImportController;
use App\Http\Controllers\Web\TemporaryPermissionsController;
use App\Http\Controllers\Web\UsersController;
use App\Http\Controllers\Web\LogController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    if (!Auth::check()) return redirect()->route('login');
    return redirect()->route('reports.index');
});

Route::controller(SessionController::class)->group(function () {
    Route::get('/login', 'index')->name('login');
    Route::post('/login', 'store')->name('auth');
    Route::middleware('auth')->group(function () {
        Route::get('/profile', 'show')->name('profile');
        Route::post('/logout', 'destroy')->name('logout');
        Route::put('/password', 'update')->name('password');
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
            Route::put('/user/{user}', 'update')->name('users.update');
            Route::delete('/user/{user}', 'destroy')->name('users.destroy');
            Route::patch('/user/{user}', 'restore')->name('users.restore');
        });

        Route::controller(TemporaryPermissionsController::class)->group(function () {
            Route::post('/permission/{user}', 'store')->name('permissions.store');
            Route::delete('/permission/{user}', 'destroy')->name('permissions.destroy');
        });

        Route::controller(LogController::class)->group(function () {
            Route::get('/logs/{user}', 'index')->name('logs.index');
        });
    }
);
