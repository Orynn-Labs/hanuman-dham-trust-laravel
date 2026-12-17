<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Event;
use App\Models\GalleryItem;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\Video;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CmsManagementController extends Controller
{
    public function events(): Response
    {
        return Inertia::render('Admin/Events', [
            'events' => Event::orderByDesc('event_date')->get(),
        ]);
    }

    public function storeEvent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:600'],
            'description' => ['nullable', 'string', 'max:5000'],
            'event_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:40'],
            'end_time' => ['nullable', 'string', 'max:40'],
            'venue' => ['required', 'string', 'max:200'],
            'status' => ['required', 'in:upcoming,completed,cancelled'],
            'is_featured' => ['nullable', 'boolean'],
            'banner' => ['nullable', 'image', 'max:3072'],
        ]);

        $bannerPath = '/images/program-mahotsav.jpg';
        if ($request->hasFile('banner')) {
            $bannerPath = '/storage/'.$request->file('banner')->store('events', 'public');
        }

        $slugBase = Str::slug($validated['title']);
        $slug = Event::where('slug', $slugBase)->exists() ? $slugBase.'-'.Str::random(4) : $slugBase;

        Event::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'description' => $validated['description'] ?? null,
            'event_date' => $validated['event_date'],
            'start_time' => $validated['start_time'] ?? null,
            'end_time' => $validated['end_time'] ?? null,
            'venue' => $validated['venue'],
            'banner_path' => $bannerPath,
            'status' => $validated['status'],
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
        ]);

        return back()->with('success', 'Event created successfully.');
    }

    public function updateEventStatus(Request $request, Event $event): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:upcoming,completed,cancelled'],
        ]);
        $event->update($validated);

        return back()->with('success', 'Event status updated.');
    }

    public function destroyEvent(Event $event): RedirectResponse
    {
        $event->delete();

        return back()->with('success', 'Event deleted.');
    }

    public function activities(): Response
    {
        return Inertia::render('Admin/Activities', [
            'activities' => Activity::orderByDesc('activity_date')->orderByDesc('id')->get(),
        ]);
    }

    public function storeActivity(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:600'],
            'body' => ['nullable', 'string', 'max:8000'],
            'activity_date' => ['required', 'date'],
            'location' => ['nullable', 'string', 'max:160'],
            'beneficiaries_count' => ['nullable', 'integer', 'min:0'],
            'is_featured' => ['nullable', 'boolean'],
            'image' => ['nullable', 'image', 'max:3072'],
        ]);

        $imagePath = '/images/hero-mandir-banner.jpg';
        if ($request->hasFile('image')) {
            $imagePath = '/storage/'.$request->file('image')->store('activities', 'public');
        }

        $slugBase = Str::slug($validated['title']);
        $slug = Activity::where('slug', $slugBase)->exists() ? $slugBase.'-'.Str::random(4) : $slugBase;

        Activity::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'body' => $validated['body'] ?? null,
            'activity_date' => $validated['activity_date'],
            'location' => $validated['location'] ?? 'Madhinath, Bareilly',
            'beneficiaries_count' => $validated['beneficiaries_count'] ?? null,
            'image_path' => $imagePath,
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => true,
        ]);

        return back()->with('success', 'Activity published.');
    }

    public function destroyActivity(Activity $activity): RedirectResponse
    {
        $activity->delete();

        return back()->with('success', 'Activity deleted.');
    }

    public function gallery(): Response
    {
        return Inertia::render('Admin/Gallery', [
            'items' => GalleryItem::orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function storeGallery(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'caption' => ['nullable', 'string', 'max:500'],
            'category' => ['required', 'string', 'max:60'],
            'taken_on' => ['nullable', 'date'],
            'is_featured' => ['nullable', 'boolean'],
            'image' => ['required', 'image', 'max:4096'],
        ]);

        $imagePath = '/storage/'.$request->file('image')->store('gallery', 'public');

        GalleryItem::create([
            'title' => $validated['title'],
            'caption' => $validated['caption'] ?? null,
            'category' => $validated['category'],
            'image_path' => $imagePath,
            'taken_on' => $validated['taken_on'] ?? now()->toDateString(),
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => true,
        ]);

        return back()->with('success', 'Photo added to gallery.');
    }

    public function destroyGallery(GalleryItem $item): RedirectResponse
    {
        $item->delete();

        return back()->with('success', 'Gallery photo removed.');
    }

    public function videos(): Response
    {
        return Inertia::render('Admin/Videos', [
            'videos' => Video::orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function storeVideo(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:800'],
            'youtube_url' => ['required', 'string', 'max:300'],
            'category' => ['required', 'string', 'max:60'],
            'published_date' => ['nullable', 'date'],
            'is_featured' => ['nullable', 'boolean'],
        ]);

        $youtubeId = Video::extractYoutubeId($validated['youtube_url']);
        if (! $youtubeId) {
            return back()->withErrors([
                'youtube_url' => 'Please enter a valid YouTube video URL or 11-character video ID.',
            ]);
        }

        Video::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'youtube_url' => $validated['youtube_url'],
            'youtube_id' => $youtubeId,
            'category' => $validated['category'],
            'published_date' => $validated['published_date'] ?? now()->toDateString(),
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => true,
        ]);

        return back()->with('success', 'YouTube video added.');
    }

    public function destroyVideo(Video $video): RedirectResponse
    {
        $video->delete();

        return back()->with('success', 'Video removed.');
    }

    public function team(): Response
    {
        return Inertia::render('Admin/Team', [
            'teamMembers' => TeamMember::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeTeam(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'designation' => ['required', 'string', 'max:120'],
            'role_group' => ['required', 'string', 'max:60'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:160'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'max:2048'],
        ]);

        $photoPath = '/images/trust-logo.jpg';
        if ($request->hasFile('photo')) {
            $photoPath = '/storage/'.$request->file('photo')->store('team', 'public');
        }

        TeamMember::create([
            'name' => $validated['name'],
            'designation' => $validated['designation'],
            'role_group' => $validated['role_group'],
            'bio' => $validated['bio'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'sort_order' => $validated['sort_order'] ?? 0,
            'photo_path' => $photoPath,
            'is_published' => true,
        ]);

        return back()->with('success', 'Team member added.');
    }

    public function destroyTeam(TeamMember $member): RedirectResponse
    {
        $member->delete();

        return back()->with('success', 'Team member removed.');
    }

    public function testimonials(): Response
    {
        return Inertia::render('Admin/Testimonials', [
            'testimonials' => Testimonial::orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function storeTestimonial(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'author_name' => ['required', 'string', 'max:120'],
            'role_or_city' => ['nullable', 'string', 'max:120'],
            'quote' => ['required', 'string', 'max:1000'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
        ]);

        Testimonial::create([
            ...$validated,
            'is_featured' => true,
            'is_published' => true,
        ]);

        return back()->with('success', 'Testimonial added.');
    }

    public function destroyTestimonial(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->delete();

        return back()->with('success', 'Testimonial deleted.');
    }

    public function contentSettings(): Response
    {
        return Inertia::render('Admin/ContentSettings', [
            'settings' => SiteSetting::allGrouped(),
        ]);
    }

    public function updateContentSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'about_ngo' => ['required', 'array'],
            'about_ngo.headline' => ['required', 'string', 'max:200'],
            'about_ngo.intro' => ['required', 'string', 'max:2000'],
            'about_ngo.mission' => ['required', 'string', 'max:1200'],
            'about_ngo.vision' => ['required', 'string', 'max:1200'],
            'president_message' => ['required', 'array'],
            'president_message.name' => ['required', 'string', 'max:120'],
            'president_message.title' => ['required', 'string', 'max:160'],
            'president_message.headline' => ['required', 'string', 'max:200'],
            'president_message.message' => ['required', 'string', 'max:4000'],
            'president_message.photo_path' => ['nullable', 'string', 'max:255'],
            'president_photo' => ['nullable', 'image', 'max:2048'],
            'objectives' => ['required', 'array', 'min:1'],
            'objectives.*.title' => ['required', 'string', 'max:180'],
            'objectives.*.description' => ['required', 'string', 'max:800'],
            'social_links' => ['required', 'array'],
            'map_location' => ['required', 'array'],
            'donation_settings' => ['required', 'array'],
        ]);

        $presidentMessage = $validated['president_message'];
        if ($request->hasFile('president_photo')) {
            $presidentMessage['photo_path'] = '/storage/'.$request->file('president_photo')->store('team', 'public');
        }

        SiteSetting::setJson('about_ngo', $validated['about_ngo']);
        SiteSetting::setJson('president_message', $presidentMessage);
        SiteSetting::setJson('objectives', array_values($validated['objectives']));
        SiteSetting::setJson('social_links', $validated['social_links']);
        SiteSetting::setJson('map_location', $validated['map_location']);
        SiteSetting::setJson('donation_settings', $validated['donation_settings']);

        return back()->with('success', 'Website content, social links, map, and Trust settings updated.');
    }
}
