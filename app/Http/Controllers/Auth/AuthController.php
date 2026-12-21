<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActionMailService;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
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
            AuditLogService::record(
                action: 'auth.login_failed',
                description: "Failed {$portal} login attempt for {$credentials['email']}",
                newValues: ['email' => $credentials['email'], 'portal' => $portal],
                request: $request,
            );

            return back()->withErrors([
                'email' => 'Invalid email address or password.',
            ])->onlyInput('email');
        }

        $user = $request->user();

        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            AuditLogService::record(
                action: 'auth.login_blocked_inactive',
                description: "Inactive account login blocked for {$user->email}",
                subject: $user,
                userId: $user->id,
                request: $request,
            );

            return back()->withErrors([
                'email' => 'This account is currently inactive. Please contact the Trust office.',
            ])->onlyInput('email');
        }

        if ($user->role !== $portal) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            $expectedPortal = $portal === 'admin' ? 'Administrator' : 'Member';

            AuditLogService::record(
                action: 'auth.login_wrong_portal',
                description: "Role mismatch on {$portal} portal for {$user->email}",
                subject: $user,
                userId: $user->id,
                request: $request,
            );

            return back()->withErrors([
                'email' => "This login page is for {$expectedPortal} accounts. Please use the appropriate portal login.",
            ])->onlyInput('email');
        }

        $request->session()->regenerate();

        AuditLogService::record(
            action: 'auth.login_success',
            description: "Signed in to {$portal} portal as {$user->email}",
            subject: $user,
            userId: $user->id,
            request: $request,
        );

        return redirect()->intended(
            $portal === 'admin' ? route('admin.dashboard') : route('member.dashboard')
        );
    }

    public function logout(Request $request): RedirectResponse
    {
        $user = $request->user();
        $wasAdmin = $user?->isAdmin();

        if ($user) {
            AuditLogService::record(
                action: 'auth.logout',
                description: "Signed out: {$user->email}",
                subject: $user,
                userId: $user->id,
                request: $request,
            );
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route($wasAdmin ? 'admin.login' : 'member.login')
            ->with('success', 'You have been signed out safely.');
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendResetLink(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::where('email', mb_strtolower(trim($validated['email'])))->first();

        if ($user && $user->is_active) {
            $token = Str::random(64);
            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token' => Hash::make($token),
                    'created_at' => now(),
                ]
            );

            $resetUrl = route('password.reset', ['token' => $token, 'email' => $user->email]);
            $mailService->sendPasswordResetEmail($user, $resetUrl);

            AuditLogService::record(
                action: 'auth.password_reset_requested',
                description: "Password reset link requested for {$user->email}",
                subject: $user,
                userId: $user->id,
                request: $request,
            );
        }

        return back()->with('success', 'If an active account exists for that email, a password reset link has been sent.');
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => $request->string('email')->toString(),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $record || ! Hash::check($validated['token'], (string) $record->token)) {
            return back()->withErrors([
                'email' => 'This password reset link is invalid or has expired.',
            ]);
        }

        if ($record->created_at && now()->diffInMinutes($record->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return back()->withErrors([
                'email' => 'This password reset link has expired. Please request a new one.',
            ]);
        }

        $user = User::where('email', $email)->first();
        if (! $user) {
            return back()->withErrors(['email' => 'Account not found.']);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
            'remember_token' => Str::random(60),
        ]);

        DB::table('password_reset_tokens')->where('email', $email)->delete();

        AuditLogService::record(
            action: 'auth.password_reset_completed',
            description: "Password reset completed for {$user->email}",
            subject: $user,
            userId: $user->id,
            request: $request,
        );

        return redirect()->route($user->isAdmin() ? 'admin.login' : 'member.login')
            ->with('success', 'Your password has been reset successfully. You can now sign in.');
    }
}
