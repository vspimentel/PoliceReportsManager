<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Http\Request;

class HandleAuthentication extends Authenticate
{
    public function handle($request, Closure $next, ...$guards)
    {
        $this->authenticate($request, $guards);

        $user = $request->user();
        if ($user && !$user->status) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw new AuthenticationException(
                'Usuario inhabilitado.',
                $guards,
                $this->redirectTo($request)
            );
        }

        return $next($request);
    }

    protected function redirectTo(Request $request): ?string
    {
        return route('login');
    }
}
