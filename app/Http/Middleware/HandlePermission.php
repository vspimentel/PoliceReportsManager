<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HandlePermission
{
    public function handle(Request $request, Closure $next, string $permission)
    {
        if (!Auth::user()) return redirect()->route('login');

        /** @var  User */
        $user = Auth::user();

        if (!$user->hasAnyPermissionTo($permission)) abort(403, 'No autorizado.');

        return $next($request);
    }
}
