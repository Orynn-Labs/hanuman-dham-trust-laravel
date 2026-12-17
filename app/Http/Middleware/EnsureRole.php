<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route($role === 'admin' ? 'admin.login' : 'member.login');
        }

        if (! $user->is_active) {
            auth()->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route($role === 'admin' ? 'admin.login' : 'member.login')
                ->withErrors(['email' => 'Your account has been deactivated. Please contact the Trust office.']);
        }

        if ($user->role !== $role) {
            return redirect()->route($user->isAdmin() ? 'admin.dashboard' : 'member.dashboard');
        }

        return $next($request);
    }
}
