<?php

namespace App\Http\Middleware;

use App\Models\Notice;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $unreadNoticesCount = 0;
        if ($user && $user->isMember()) {
            $unreadNoticesCount = Notice::whereNotNull('published_at')
                ->where('published_at', '<=', now())
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
                })
                ->whereDoesntHave('reads', fn ($q) => $q->where('user_id', $user->id))
                ->count();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'phone' => $user->phone,
                    'membership_number' => $user->memberProfile?->membership_number,
                    'unread_notices_count' => $unreadNoticesCount,
                ] : null,
            ],
            'siteSettings' => fn () => SiteSetting::allGrouped(),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'pledge' => fn () => $request->session()->get('pledge'),
            ],
        ];
    }
}
