<?php

use App\Http\Middleware\HandleAuthentication;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\HandlePermission;
use App\Http\Middleware\HandleUnitSession;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->alias([
            'auth' => HandleAuthentication::class,
            'hasPermissionTo' => HandlePermission::class,
        ]);

        $middleware->web([
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            if (!app()->environment('local') && in_array($response->getStatusCode(), [500, 503, 404, 403])) {
                //if (in_array($response->getStatusCode(), [500, 503, 404, 403])) {
                if ($request->header('X-Inertia')) {
                    return Inertia::render('auth/error', [
                        'status' => $response->getStatusCode()
                    ])->toResponse($request)->setStatusCode($response->getStatusCode());
                }
            } elseif ($response->getStatusCode() === 419) {
                return back()->withErrors(['error' => 'La página expiró, por favor intenta de nuevo.']);
            }

            return $response;
        });
    })->create();
