<?php

use App\Http\Middleware\HandleAuthentication;
use App\Http\Middleware\HandleInertiaRequests;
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
        ]);

        $middleware->web([
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            if ($request->expectsJson()) {
                return $response;
                // return match ($response->getStatusCode()) {
                //     403 => response()->json(['message' => 'No tienes permiso para realizar esta acción.'], 403),
                //     404 => response()->json(['message' => 'Recurso no encontrado.'], 404),
                //     500 => response()->json(['message' => 'Error interno del servidor.'], 500),
                //     419 => response()->json(['message' => 'La sesión ha expirado. Por favor, recarga la página e inténtalo de nuevo.'], 419),
                //     default => response()->json(['message' => 'Error desconocido.'], $response->getStatusCode()),
                // };
            }
            if (!app()->environment('local') && in_array($response->getStatusCode(), [500, 503, 404, 403])) {
                //if (in_array($response->getStatusCode(), [500, 503, 404, 403])) {
                return Inertia::render('auth/error', ['status' => $response->getStatusCode()])
                    ->toResponse($request)->setStatusCode($response->getStatusCode());
            }
            return $response;
        });
    })->create();
