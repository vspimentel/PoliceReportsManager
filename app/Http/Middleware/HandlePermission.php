<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HandlePermission
{

    public function handle(Request $request, Closure $next, string $permission)
    {
        if (!Auth::user()) return redirect()->route('login');

        $user = Auth::user();

        //if (!$user->hasAnyPermissionTo($permission)) abort(403, 'Unauthorized action.');

        return $next($request);
    }
}
