<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Donation;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\GalleryItem;
use App\Models\PressNote;
use App\Models\Video;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PublicContentController extends Controller
{
    public function activities(Request $request): Response
    {
        $category = $request->string('category')->toString();

        $latestActivity = Activity::where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderByDesc('activity_date')
            ->first();

        $activities = Activity::where('is_published', true)
            ->when($category !== '' && $category !== 'All', fn ($q) => $q->where('category', $category))
            ->orderByDesc('activity_date')
            ->orderByDesc('id')
            ->get();

        $categories = Activity::where('is_published', true)
            ->distinct()
            ->pluck('category')
            ->values();

        return Inertia::render('Activities/Index', [
            'latestActivity' => $latestActivity,
            'activities' => $activities,
            'categories' => $categories,
            'selectedCategory' => $category ?: 'All',
        ]);
    }

    public function activityDetail(string $slug): Response
    {
        $activity = Activity::where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $recent = Activity::where('is_published', true)
            ->where('id', '!=', $activity->id)
            ->orderByDesc('activity_date')
            ->take(3)
            ->get();

        return Inertia::render('Activities/Show', [
            'activity' => $activity,
            'recentActivities' => $recent,
        ]);
    }

    public function events(): Response
    {
        $upcomingEvents = Event::where('status', 'upcoming')
            ->whereDate('event_date', '>=', today())
            ->orderBy('event_date')
            ->get();

        $pastEvents = Event::where(function ($q) {
            $q->where('status', '!=', 'upcoming')
                ->orWhereDate('event_date', '<', today());
        })
            ->orderByDesc('event_date')
            ->take(24)
            ->get();

        return Inertia::render('Events/Index', [
            'upcomingEvents' => $upcomingEvents,
            'pastEvents' => $pastEvents,
        ]);
    }

    public function eventDetail(string $slug): Response
    {
        $event = Event::where('slug', $slug)->firstOrFail();
        $registeredGuests = (int) EventRegistration::where('event_id', $event->id)
            ->where('status', 'registered')
            ->sum('guests_count');

        return Inertia::render('Events/Show', [
            'event' => $event,
            'registeredGuests' => $registeredGuests,
        ]);
    }

    public function registerForEvent(Request $request, Event $event, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'guests_count' => ['required', 'integer', 'min:1', 'max:20'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        if ($event->status !== 'upcoming' || ($event->event_date && $event->event_date->lt(today()))) {
            return back()->with('error', 'Registration is closed for this event.');
        }

        $existing = EventRegistration::where('event_id', $event->id)
            ->where('email', mb_strtolower(trim($validated['email'])))
            ->first();

        if ($existing) {
            return back()->with('info', 'You are already registered for this event.');
        }

        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'user_id' => $request->user()?->id,
            'name' => trim($validated['name']),
            'email' => mb_strtolower(trim($validated['email'])),
            'phone' => $validated['phone'] ?? null,
            'guests_count' => $validated['guests_count'],
            'notes' => $validated['notes'] ?? null,
            'status' => 'registered',
        ]);

        $mailService->sendEventRegistrationEmail($event, $registration);

        return back()->with('success', "Thank you {$registration->name}! Your RSVP for {$event->title} is confirmed.");
    }

    public function gallery(Request $request): Response
    {
        $category = $request->string('category')->toString();

        $items = GalleryItem::where('is_published', true)
            ->when($category !== '' && $category !== 'All', fn ($q) => $q->where('category', $category))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        $categories = GalleryItem::where('is_published', true)
            ->distinct()
            ->pluck('category')
            ->values();

        return Inertia::render('Gallery/Index', [
            'items' => $items,
            'categories' => $categories,
            'selectedCategory' => $category ?: 'All',
        ]);
    }

    public function videos(Request $request): Response
    {
        $category = $request->string('category')->toString();

        $videos = Video::where('is_published', true)
            ->when($category !== '' && $category !== 'All', fn ($q) => $q->where('category', $category))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        $categories = Video::where('is_published', true)
            ->distinct()
            ->pluck('category')
            ->values();

        return Inertia::render('Videos/Index', [
            'videos' => $videos,
            'categories' => $categories,
            'selectedCategory' => $category ?: 'All',
        ]);
    }

    public function donors(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $cause = $request->string('cause')->toString();

        $query = Donation::where('status', 'receipt_issued')
            ->where('show_in_donor_list', true);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('donor_name', 'like', "%{$search}%")
                    ->orWhere('donor_city', 'like', "%{$search}%")
                    ->orWhere('receipt_number', 'like', "%{$search}%");
            });
        }

        if ($cause !== '' && $cause !== 'All') {
            $query->where('cause', $cause);
        }

        $donors = $query->orderByDesc('donated_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Donation $d) => [
                'id' => $d->id,
                'receipt_number' => $d->receipt_number,
                'donor_name' => $d->donor_name,
                'donor_city' => $d->donor_city,
                'cause' => $d->cause,
                'payment_mode' => $d->payment_mode,
                'amount' => $d->hide_amount_publicly ? null : $d->amount,
                'donated_at' => optional($d->donated_at)->format('d M Y'),
            ]);

        $causes = Donation::where('status', 'receipt_issued')
            ->where('show_in_donor_list', true)
            ->distinct()
            ->pluck('cause')
            ->values();

        $totalVerifiedAmount = Donation::where('status', 'receipt_issued')->sum('amount');
        $totalReceipts = Donation::where('status', 'receipt_issued')->count();

        return Inertia::render('Donors/Index', [
            'donors' => $donors,
            'causes' => $causes,
            'filters' => [
                'search' => $search,
                'cause' => $cause ?: 'All',
            ],
            'stats' => [
                'total_amount' => (int) $totalVerifiedAmount,
                'total_receipts' => $totalReceipts,
            ],
        ]);
    }

    public function pressNotes(Request $request): Response
    {
        $defaultTab = $request->is('press-notes') ? 'press_note' : 'all';
        $tab = $request->string('tab')->toString() ?: $defaultTab;
        if (! in_array($tab, ['all', 'news_room', 'press_note'], true)) {
            $tab = 'all';
        }

        $items = PressNote::where('is_published', true)
            ->when($tab !== 'all', fn ($q) => $q->where('type', $tab))
            ->orderByDesc('published_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('PressNotes/Index', [
            'items' => $items,
            'activeTab' => $tab,
        ]);
    }

    public function pressNoteAttachment(Request $request, PressNote $pressNote): BinaryFileResponse
    {
        abort_if(! $pressNote->is_published || ! $pressNote->attachment_path, 404);

        $rawPath = str_replace("\0", '', (string) $pressNote->attachment_path);
        $relativePath = ltrim(str_replace('/storage/', '', $rawPath), '/');
        $storageBase = realpath(Storage::disk('public')->path(''));
        $fullPath = realpath(Storage::disk('public')->path($relativePath));

        abort_if(
            ! $storageBase
            || ! $fullPath
            || ! is_file($fullPath)
            || ! str_starts_with($fullPath, $storageBase.DIRECTORY_SEPARATOR),
            404
        );

        if ($request->boolean('preview')) {
            return response()->file($fullPath);
        }

        return response()->download($fullPath, basename($fullPath));
    }
}
