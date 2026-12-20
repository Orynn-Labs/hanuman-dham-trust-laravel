<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showAdminLogin(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Auth/AdminLogin');
    }

    public function showMemberLogin(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isMember()) {
            return redirect()->route('member.dashboard');
        }

        return Inertia::render('Auth/MemberLogin');
    }

    public function login(Request $request, string $portal): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $remember = $request->boolean('remember');

        if (! Auth::attempt($credentials, $remember)) {
            return back()->withErrors([
                'email' => 'Invalid email address or password.',
            ])->onlyInput('email');
        }

        $user = $request->user();

        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()->withErrors([
                'email' => 'This account is currently inactive. Please contact the Trust office.',
            ])->onlyInput('email');
        }

        if ($user->role !== $portal) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            $expectedPortal = $portal === 'admin' ? 'Administrator' : 'Member';

            return back()->withErrors([
                'email' => "This login page is for {$expectedPortal} accounts. Please use the appropriate portal login.",
            ])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended(
            $portal === 'admin' ? route('admin.dashboard') : route('member.dashboard')
        );
    }

    public function logout(Request $request): RedirectResponse
    {
        $wasAdmin = $request->user()?->isAdmin();

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route($wasAdmin ? 'admin.login' : 'member.login')
            ->with('success', 'You have been signed out safely.');
    }
}
