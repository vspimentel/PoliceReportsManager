<?php

namespace App\Http\Middleware;

use App\Models\Unit;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'csrf' => csrf_token(),
            'timestamp' => now()->timestamp,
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
