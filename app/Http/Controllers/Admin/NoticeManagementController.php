<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NoticeManagementController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Notices', [
            'notices' => Notice::with('creator')->orderByDesc('is_pinned')->orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $this->validateNotice($request, includeSendEmail: true);

        $notice = Notice::create([
            'title' => $validated['title'],
            'title_hi' => $validated['title_hi'] ?? null,
            'body' => $validated['body'],
            'body_hi' => $validated['body_hi'] ?? null,
            'category' => $validated['category'],
            'audience' => $validated['audience'],
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'is_public' => (bool) ($validated['is_public'] ?? false),
            'published_at' => now(),
            'expires_at' => $validated['expires_at'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        $emailedCount = 0;
        if ($request->boolean('send_email', true)) {
            $emailedCount = $mailService->sendNoticeBroadcast($notice);
        }

        return back()->with(
            'success',
            $emailedCount > 0
                ? "Notice published and emailed to {$emailedCount} active member(s)."
                : 'Notice published to the portal.'
        );
    }

    public function update(Request $request, Notice $notice): RedirectResponse
    {
        $validated = $this->validateNotice($request);

        $notice->update([
            'title' => $validated['title'],
            'title_hi' => $validated['title_hi'] ?? null,
            'body' => $validated['body'],
            'body_hi' => $validated['body_hi'] ?? null,
            'category' => $validated['category'],
            'audience' => $validated['audience'],
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'is_public' => (bool) ($validated['is_public'] ?? false),
            'expires_at' => $validated['expires_at'] ?? null,
        ]);

        return back()->with('success', 'Notice updated.');
    }

    public function togglePin(Notice $notice): RedirectResponse
    {
        $nextPinned = ! $notice->is_pinned;
        $notice->update(['is_pinned' => $nextPinned]);

        return back()->with(
            'success',
            $nextPinned ? 'Notice pinned to top.' : 'Notice unpinned.'
        );
    }

    public function broadcast(Notice $notice, ActionMailService $mailService): RedirectResponse
    {
        $count = $mailService->sendNoticeBroadcast($notice);

        return back()->with('success', "Notice emailed to {$count} active member(s).");
    }

    public function destroy(Notice $notice): RedirectResponse
    {
        $notice->delete();

        return back()->with('success', 'Notice deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateNotice(Request $request, bool $includeSendEmail = false): array
    {
        $rules = [
            'title' => ['required', 'string', 'max:200'],
            'title_hi' => ['nullable', 'string', 'max:200'],
            'body' => ['required', 'string', 'max:5000'],
            'body_hi' => ['nullable', 'string', 'max:5000'],
            'category' => ['required', 'in:General,Meeting,Event,Urgent'],
            'audience' => ['required', 'in:all_members,committee,public'],
            'is_pinned' => ['nullable', 'boolean'],
            'is_public' => ['nullable', 'boolean'],
            'expires_at' => ['nullable', 'date'],
        ];

        if ($includeSendEmail) {
            $rules['send_email'] = ['nullable', 'boolean'];
        }

        return $request->validate($rules);
    }
}
