<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'csrf' => csrf_token(),
            'timestamp' => now()->timestamp,
            'maps_api_key' => config('services.google_maps.key'),
            'auth' => [
                'user' => $request->user()?->load([
                    'roles.unit',
                    'roles.permissions.unit',
                    'permissions.unit',
                    'activeTemporaryPermissions.permission.unit',
                    'activeTemporaryPermissions.target',
                    'logs'
                ]),
            ],
            'ziggy' => fn(): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'success' => $request->session()->get('success'),
        ];
    }
}
