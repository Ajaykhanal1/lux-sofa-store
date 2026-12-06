<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        health: '/up',
        apiPrefix: 'api',
        commands: __DIR__.'/../app/Console/Commands',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'sanctum' => \Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
            'admin.only' => \App\Http\Middleware\AdminOnly::class,
        ]);

        // CORS is handled by Laravel's global HandleCors middleware (see config/cors.php).
        $middleware->api(prepend: [
            \App\Http\Middleware\NoClientCache::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (AuthenticationException $e, $request) {
            if ($request->is('api/*')) {
                return response()->json(['error' => 'Unauthenticated. Please login.'], 401);
            }
        });

        $exceptions->render(function (NotFoundHttpException $e, $request) {
            if ($request->is('api/*')) {
                return response()->json(['error' => 'Resource not found.'], 404);
            }
        });

        // Never leak SQL, file paths or stack traces through the API.
        $exceptions->render(function (HttpExceptionInterface $e, $request) {
            if ($request->is('api/*')) {
                return response()->json(
                    ['error' => $e->getMessage() ?: 'Request failed.'],
                    $e->getStatusCode()
                )->withHeaders($e->getHeaders());
            }
        });

        $exceptions->render(function (\Throwable $e, $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            if ($e instanceof ValidationException) {
                return null;
            }

            report($e);

            return response()->json(['error' => 'Server error.'], 500);
        });
    })->create();
