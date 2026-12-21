<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Donation;
use App\Models\Event;
use App\Models\GalleryItem;
use App\Models\PressNote;
use App\Models\Video;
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
            ->orderBy('event_date')
            ->get();

        $pastEvents = Event::where('status', '!=', 'upcoming')
            ->orderByDesc('event_date')
            ->take(12)
            ->get();

        return Inertia::render('Events/Index', [
            'upcomingEvents' => $upcomingEvents,
            'pastEvents' => $pastEvents,
        ]);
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

        $relativePath = ltrim(str_replace('/storage/', '', $pressNote->attachment_path), '/');
        abort_if(! Storage::disk('public')->exists($relativePath), 404);

        $fullPath = Storage::disk('public')->path($relativePath);
        if ($request->boolean('preview')) {
            return response()->file($fullPath);
        }

        return response()->download($fullPath, basename($relativePath));
    }
}
