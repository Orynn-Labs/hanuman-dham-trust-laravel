<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Event;
use App\Models\GalleryItem;
use App\Models\PressNote;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use App\Models\Testimonial;
use App\Models\Video;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
            'title_hi' => ['nullable', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:600'],
            'summary_hi' => ['nullable', 'string', 'max:600'],
            'description' => ['nullable', 'string', 'max:5000'],
            'description_hi' => ['nullable', 'string', 'max:5000'],
            'event_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:40'],
            'end_time' => ['nullable', 'string', 'max:40'],
            'venue' => ['required', 'string', 'max:200'],
            'venue_hi' => ['nullable', 'string', 'max:200'],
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
            'title_hi' => $validated['title_hi'] ?? null,
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'summary_hi' => $validated['summary_hi'] ?? null,
            'description' => $validated['description'] ?? null,
            'description_hi' => $validated['description_hi'] ?? null,
            'event_date' => $validated['event_date'],
            'start_time' => $validated['start_time'] ?? null,
            'end_time' => $validated['end_time'] ?? null,
            'venue' => $validated['venue'],
            'venue_hi' => $validated['venue_hi'] ?? null,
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
            'title_hi' => ['nullable', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:600'],
            'summary_hi' => ['nullable', 'string', 'max:600'],
            'body' => ['nullable', 'string', 'max:8000'],
            'body_hi' => ['nullable', 'string', 'max:8000'],
            'activity_date' => ['required', 'date'],
            'location' => ['nullable', 'string', 'max:160'],
            'location_hi' => ['nullable', 'string', 'max:160'],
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
            'title_hi' => $validated['title_hi'] ?? null,
            'slug' => $slug,
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'summary_hi' => $validated['summary_hi'] ?? null,
            'body' => $validated['body'] ?? null,
            'body_hi' => $validated['body_hi'] ?? null,
            'activity_date' => $validated['activity_date'],
            'location' => $validated['location'] ?? 'Madhinath, Bareilly',
            'location_hi' => $validated['location_hi'] ?? null,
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

    public function pressNotes(): Response
    {
        return Inertia::render('Admin/PressNotes', [
            'pressNotes' => PressNote::orderByDesc('published_date')
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function storePressNote(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'type' => ['required', 'in:news_room,press_note'],
            'source' => ['nullable', 'string', 'max:160'],
            'published_date' => ['nullable', 'date'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'is_published' => ['nullable', 'boolean'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:6144'],
        ]);

        $attachmentPath = null;
        $attachmentType = null;
        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentPath = '/storage/'.$file->store('press-notes', 'public');
            $ext = strtolower($file->getClientOriginalExtension());
            $attachmentType = $ext === 'pdf' ? 'pdf' : 'image';
        }

        PressNote::create([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'source' => $validated['source'] ?? null,
            'published_date' => $validated['published_date'] ?? now()->toDateString(),
            'summary' => $validated['summary'] ?? null,
            'attachment_path' => $attachmentPath,
            'attachment_type' => $attachmentType,
            'external_url' => $validated['external_url'] ?? null,
            'is_published' => $request->boolean('is_published', true),
        ]);

        return back()->with('success', 'News / Press item published.');
    }

    public function updatePressNote(Request $request, PressNote $pressNote): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'type' => ['required', 'in:news_room,press_note'],
            'source' => ['nullable', 'string', 'max:160'],
            'published_date' => ['nullable', 'date'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'is_published' => ['nullable', 'boolean'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:6144'],
        ]);

        $attachmentPath = $pressNote->attachment_path;
        $attachmentType = $pressNote->attachment_type;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentPath = '/storage/'.$file->store('press-notes', 'public');
            $ext = strtolower($file->getClientOriginalExtension());
            $attachmentType = $ext === 'pdf' ? 'pdf' : 'image';
        }

        $pressNote->update([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'source' => $validated['source'] ?? null,
            'published_date' => $validated['published_date'] ?? $pressNote->published_date,
            'summary' => $validated['summary'] ?? null,
            'attachment_path' => $attachmentPath,
            'attachment_type' => $attachmentType,
            'external_url' => $validated['external_url'] ?? null,
            'is_published' => $request->boolean('is_published', $pressNote->is_published),
        ]);

        return back()->with('success', 'News / Press item updated.');
    }

    public function destroyPressNote(PressNote $pressNote): RedirectResponse
    {
        $pressNote->delete();

        return back()->with('success', 'News / Press item removed.');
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
            'name_hi' => ['nullable', 'string', 'max:120'],
            'designation' => ['required', 'string', 'max:120'],
            'designation_hi' => ['nullable', 'string', 'max:120'],
            'role_group' => ['required', 'string', 'max:60'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'bio_hi' => ['nullable', 'string', 'max:1000'],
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
            'name_hi' => $validated['name_hi'] ?? null,
            'designation' => $validated['designation'],
            'designation_hi' => $validated['designation_hi'] ?? null,
            'role_group' => $validated['role_group'],
            'bio' => $validated['bio'] ?? null,
            'bio_hi' => $validated['bio_hi'] ?? null,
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
            'author_name_hi' => ['nullable', 'string', 'max:120'],
            'role_or_city' => ['nullable', 'string', 'max:120'],
            'role_or_city_hi' => ['nullable', 'string', 'max:120'],
            'quote' => ['required', 'string', 'max:1000'],
            'quote_hi' => ['nullable', 'string', 'max:1000'],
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
        $request->validate([
            'logo_file' => ['nullable', 'image', 'max:4096'],
            'hero_banner_file' => ['nullable', 'image', 'max:6144'],
            'about_banner_file' => ['nullable', 'image', 'max:6144'],
            'contact_banner_file' => ['nullable', 'image', 'max:6144'],
            'president_photo' => ['nullable', 'image', 'max:4096'],
        ]);

        if ($request->has('branding_media')) {
            $branding = SiteSetting::getJson('branding_media');
            $incoming = $request->input('branding_media', []);
            if (is_array($incoming)) {
                $branding = array_merge($branding, $incoming);
            }

            $fileMap = [
                'logo_file' => 'logo_path',
                'hero_banner_file' => 'hero_banner_path',
                'about_banner_file' => 'about_banner_path',
                'contact_banner_file' => 'contact_banner_path',
            ];

            foreach ($fileMap as $inputKey => $settingKey) {
                if ($request->hasFile($inputKey)) {
                    $branding[$settingKey] = '/storage/'.$request->file($inputKey)->store('branding', 'public');
                }
            }

            SiteSetting::setJson('branding_media', $branding);
        }

        if ($request->has('trust_identity')) {
            $validated = $request->validate([
                'trust_identity' => ['required', 'array'],
                'trust_identity.name' => ['required', 'string', 'max:200'],
                'trust_identity.short_name' => ['required', 'string', 'max:120'],
                'trust_identity.hindi_name' => ['nullable', 'string', 'max:200'],
                'trust_identity.invocation' => ['nullable', 'string', 'max:200'],
                'trust_identity.tagline' => ['nullable', 'string', 'max:255'],
                'trust_identity.description' => ['required', 'string', 'max:1500'],
                'trust_identity.address_street' => ['required', 'string', 'max:200'],
                'trust_identity.address_locality' => ['required', 'string', 'max:120'],
                'trust_identity.address_state' => ['required', 'string', 'max:120'],
                'trust_identity.address_postal_code' => ['required', 'string', 'max:30'],
                'trust_identity.address_country' => ['required', 'string', 'max:80'],
                'trust_identity.address_full' => ['required', 'string', 'max:350'],
                'trust_identity.phone' => ['nullable', 'string', 'max:60'],
                'trust_identity.email' => ['required', 'email', 'max:160'],
                'trust_identity.office_hours' => ['nullable', 'string', 'max:200'],
                'trust_identity.darshan_timings' => ['required', 'array', 'min:1'],
                'trust_identity.darshan_timings.*.label' => ['required', 'string', 'max:120'],
                'trust_identity.darshan_timings.*.time' => ['required', 'string', 'max:120'],
                'trust_identity.credibility_badges' => ['nullable', 'array'],
            ]);
            SiteSetting::setJson('trust_identity', $validated['trust_identity']);
        }

        if ($request->has('home_page')) {
            $validated = $request->validate([
                'home_page' => ['required', 'array'],
                'home_page.hero_headline_prefix' => ['required', 'string', 'max:160'],
                'home_page.hero_headline_highlight' => ['required', 'string', 'max:160'],
                'home_page.hero_primary_cta' => ['required', 'string', 'max:80'],
                'home_page.hero_secondary_cta' => ['required', 'string', 'max:80'],
                'home_page.hero_tertiary_cta' => ['required', 'string', 'max:80'],
                'home_page.impact_kicker' => ['nullable', 'string', 'max:100'],
                'home_page.impact_heading' => ['required', 'string', 'max:200'],
                'home_page.impact_metrics' => ['required', 'array', 'min:1'],
                'home_page.impact_metrics.*.value' => ['required', 'integer', 'min:0'],
                'home_page.impact_metrics.*.suffix' => ['nullable', 'string', 'max:20'],
                'home_page.impact_metrics.*.label' => ['required', 'string', 'max:140'],
                'home_page.impact_metrics.*.detail' => ['required', 'string', 'max:240'],
                'home_page.programs_kicker' => ['nullable', 'string', 'max:100'],
                'home_page.programs_heading' => ['required', 'string', 'max:200'],
                'home_page.cta_badge' => ['nullable', 'string', 'max:160'],
                'home_page.cta_heading' => ['required', 'string', 'max:200'],
                'home_page.cta_description' => ['required', 'string', 'max:1000'],
            ]);
            $homeData = $validated['home_page'];
            $homeData['impact_metrics'] = array_map(fn ($m) => [
                'value' => (int) $m['value'],
                'suffix' => $m['suffix'] ?? '',
                'label' => $m['label'],
                'detail' => $m['detail'],
            ], array_values($homeData['impact_metrics']));
            SiteSetting::setJson('home_page', $homeData);
        }

        if ($request->has('about_ngo')) {
            $validated = $request->validate([
                'about_ngo' => ['required', 'array'],
                'about_ngo.kicker' => ['nullable', 'string', 'max:120'],
                'about_ngo.headline' => ['required', 'string', 'max:200'],
                'about_ngo.intro' => ['required', 'string', 'max:2000'],
                'about_ngo.banner_caption' => ['nullable', 'string', 'max:240'],
                'about_ngo.mission' => ['required', 'string', 'max:1200'],
                'about_ngo.vision' => ['required', 'string', 'max:1200'],
                'about_ngo.pillars' => ['nullable', 'array'],
                'about_ngo.pillars.*.title' => ['required', 'string', 'max:160'],
                'about_ngo.pillars.*.description' => ['required', 'string', 'max:600'],
            ]);
            SiteSetting::setJson('about_ngo', $validated['about_ngo']);
        }

        if ($request->has('president_message')) {
            $validated = $request->validate([
                'president_message' => ['required', 'array'],
                'president_message.name' => ['required', 'string', 'max:120'],
                'president_message.title' => ['required', 'string', 'max:160'],
                'president_message.headline' => ['required', 'string', 'max:200'],
                'president_message.message' => ['required', 'string', 'max:4000'],
                'president_message.photo_path' => ['nullable', 'string', 'max:255'],
            ]);
            $presidentMessage = $validated['president_message'];
            if ($request->hasFile('president_photo')) {
                $presidentMessage['photo_path'] = '/storage/'.$request->file('president_photo')->store('team', 'public');
            }
            SiteSetting::setJson('president_message', $presidentMessage);
        }

        if ($request->has('objectives')) {
            $validated = $request->validate([
                'objectives' => ['required', 'array', 'min:1'],
                'objectives.*.title' => ['required', 'string', 'max:180'],
                'objectives.*.description' => ['required', 'string', 'max:800'],
            ]);
            SiteSetting::setJson('objectives', array_values($validated['objectives']));
        }

        if ($request->has('transparency_legal')) {
            $validated = $request->validate([
                'transparency_legal' => ['required', 'array'],
                'transparency_legal.nature_of_activities' => ['required', 'string', 'max:200'],
                'transparency_legal.pan' => ['required', 'string', 'max:30'],
                'transparency_legal.show_pan_publicly' => ['nullable'],
                'transparency_legal.validity_period' => ['required', 'string', 'max:120'],
                'transparency_legal.registrations' => ['required', 'array', 'min:1'],
                'transparency_legal.commitments' => ['required', 'array', 'min:1'],
                'transparency_legal.annual_reports_heading' => ['required', 'string', 'max:200'],
                'transparency_legal.annual_reports_body' => ['required', 'string', 'max:1500'],
            ]);
            $legal = $validated['transparency_legal'];
            $legal['show_pan_publicly'] = filter_var($legal['show_pan_publicly'] ?? false, FILTER_VALIDATE_BOOLEAN);
            $legal['registrations'] = array_values($legal['registrations']);
            $legal['commitments'] = array_values(array_filter($legal['commitments'], fn ($c) => trim((string) $c) !== ''));
            SiteSetting::setJson('transparency_legal', $legal);
        }

        if ($request->has('pages_copy')) {
            $pagesCopy = SiteSetting::getJson('pages_copy');
            $incoming = $request->input('pages_copy', []);
            if (is_array($incoming)) {
                foreach ($incoming as $pageKey => $fields) {
                    if (is_array($fields)) {
                        $pagesCopy[$pageKey] = [
                            'kicker' => (string) ($fields['kicker'] ?? ''),
                            'heading' => (string) ($fields['heading'] ?? ''),
                            'subtitle' => (string) ($fields['subtitle'] ?? ''),
                        ];
                    }
                }
            }
            SiteSetting::setJson('pages_copy', $pagesCopy);
        }

        if ($request->has('social_links')) {
            $social = $request->validate([
                'social_links' => ['required', 'array'],
                'social_links.facebook' => ['nullable', 'url:http,https', 'max:255'],
                'social_links.instagram' => ['nullable', 'url:http,https', 'max:255'],
                'social_links.youtube' => ['nullable', 'url:http,https', 'max:255'],
                'social_links.whatsapp' => ['nullable', 'url:http,https', 'max:255'],
                'social_links.x' => ['nullable', 'url:http,https', 'max:255'],
            ])['social_links'];
            SiteSetting::setJson('social_links', $social);
            AuditLogService::record('settings.social_links_updated', 'Updated social media links');
        }

        if ($request->has('map_location')) {
            $map = $request->validate([
                'map_location' => ['required', 'array'],
                'map_location.label' => ['nullable', 'string', 'max:200'],
                'map_location.landmark' => ['nullable', 'string', 'max:255'],
                'map_location.embed_url' => ['nullable', 'url:http,https', 'max:600'],
                'map_location.directions_url' => ['nullable', 'url:http,https', 'max:600'],
            ])['map_location'];
            SiteSetting::setJson('map_location', $map);
            AuditLogService::record('settings.map_location_updated', 'Updated Google Maps location settings');
        }

        if ($request->has('donation_settings') || $request->hasFile('upi_qr_file')) {
            $request->validate([
                'donation_settings' => ['nullable', 'array'],
                'donation_settings.upi_id' => ['nullable', 'string', 'max:120'],
                'donation_settings.upi_qr_path' => ['nullable', 'string', 'max:255'],
                'donation_settings.account_name' => ['nullable', 'string', 'max:180'],
                'donation_settings.bank_name' => ['nullable', 'string', 'max:180'],
                'donation_settings.account_number' => ['nullable', 'string', 'max:80'],
                'donation_settings.ifsc_code' => ['nullable', 'string', 'max:40'],
                'donation_settings.admin_notification_email' => ['nullable', 'email', 'max:160'],
                'upi_qr_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            ]);

            $existing = SiteSetting::getJson('donation_settings');
            $incoming = $request->input('donation_settings', []);
            $merged = is_array($incoming) ? array_merge($existing, array_intersect_key($incoming, $existing)) : $existing;
            $previousQrPath = (string) ($existing['upi_qr_path'] ?? '');

            if ($request->hasFile('upi_qr_file')) {
                $merged['upi_qr_path'] = '/storage/'.$request->file('upi_qr_file')->store('donations', 'public');
            } else {
                $candidateQr = trim((string) ($merged['upi_qr_path'] ?? ''));
                $merged['upi_qr_path'] = ($candidateQr === '' || (str_starts_with($candidateQr, '/storage/donations/') && ! str_contains($candidateQr, '..')))
                    ? $candidateQr
                    : $previousQrPath;
            }

            if (
                $previousQrPath !== ''
                && $previousQrPath !== $merged['upi_qr_path']
                && str_starts_with($previousQrPath, '/storage/donations/')
                && ! str_contains($previousQrPath, '..')
            ) {
                $donationsBase = realpath(Storage::disk('public')->path('donations'));
                $oldRelative = ltrim(substr($previousQrPath, strlen('/storage/')), '/');
                $resolvedOld = realpath(Storage::disk('public')->path($oldRelative));
                if ($donationsBase && $resolvedOld && str_starts_with($resolvedOld, $donationsBase.DIRECTORY_SEPARATOR)) {
                    Storage::disk('public')->delete($oldRelative);
                }
            }

            SiteSetting::setJson('donation_settings', $merged);
            AuditLogService::record(
                action: 'settings.donation_updated',
                description: 'Updated donation bank/UPI settings',
                oldValues: $existing,
                newValues: $merged,
            );
        }

        if ($request->has('legal_policies')) {
            $policies = SiteSetting::getJson('legal_policies');
            $incoming = $request->input('legal_policies', []);
            if (is_array($incoming)) {
                foreach (['terms_and_conditions', 'privacy_policy', 'refund_policy', 'disclaimer'] as $key) {
                    if (isset($incoming[$key]) && is_array($incoming[$key])) {
                        $policies[$key] = [
                            'title' => (string) ($incoming[$key]['title'] ?? ($policies[$key]['title'] ?? '')),
                            'title_hi' => (string) ($incoming[$key]['title_hi'] ?? ($policies[$key]['title_hi'] ?? '')),
                            'last_updated' => (string) ($incoming[$key]['last_updated'] ?? ($policies[$key]['last_updated'] ?? now()->toDateString())),
                            'content' => (string) ($incoming[$key]['content'] ?? ($policies[$key]['content'] ?? '')),
                            'content_hi' => (string) ($incoming[$key]['content_hi'] ?? ($policies[$key]['content_hi'] ?? '')),
                        ];
                    }
                }
            }
            SiteSetting::setJson('legal_policies', $policies);
        }

        return back()->with('success', 'Content changes published to live website.');
    }

    public function programs(): Response
    {
        return Inertia::render('Admin/Programs', [
            'programs' => Program::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeProgram(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'hindi_title' => ['nullable', 'string', 'max:200'],
            'category' => ['required', 'in:Religious Seva,Charitable Welfare'],
            'short_description' => ['required', 'string', 'max:600'],
            'short_description_hi' => ['nullable', 'string', 'max:600'],
            'overview' => ['nullable', 'string', 'max:4000'],
            'overview_hi' => ['nullable', 'string', 'max:4000'],
            'schedule' => ['nullable', 'string', 'max:255'],
            'schedule_hi' => ['nullable', 'string', 'max:255'],
            'beneficiaries' => ['nullable', 'string', 'max:255'],
            'beneficiaries_hi' => ['nullable', 'string', 'max:255'],
            'suggested_seva_inr' => ['required', 'integer', 'min:1'],
            'goal_amount' => ['nullable', 'integer', 'min:0'],
            'raised_amount' => ['nullable', 'integer', 'min:0'],
            'highlights' => ['nullable', 'array'],
            'icon_name' => ['required', 'in:flame,utensils,heart,book,stethoscope,sparkles'],
            'image_alt' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $imagePath = '/images/program-nitya-pooja.jpg';
        if ($request->hasFile('image')) {
            $imagePath = '/storage/'.$request->file('image')->store('programs', 'public');
        }

        $slugBase = Str::slug($validated['title']);
        $slug = Program::where('slug', $slugBase)->exists() ? $slugBase.'-'.Str::random(4) : $slugBase;

        Program::create([
            'slug' => $slug,
            'title' => $validated['title'],
            'hindi_title' => $validated['hindi_title'] ?? null,
            'category' => $validated['category'],
            'short_description' => $validated['short_description'],
            'short_description_hi' => $validated['short_description_hi'] ?? null,
            'overview' => $validated['overview'] ?? $validated['short_description'],
            'overview_hi' => $validated['overview_hi'] ?? null,
            'schedule' => $validated['schedule'] ?? null,
            'schedule_hi' => $validated['schedule_hi'] ?? null,
            'beneficiaries' => $validated['beneficiaries'] ?? null,
            'beneficiaries_hi' => $validated['beneficiaries_hi'] ?? null,
            'suggested_seva_inr' => $validated['suggested_seva_inr'],
            'goal_amount' => isset($validated['goal_amount']) && (int) $validated['goal_amount'] > 0 ? (int) $validated['goal_amount'] : null,
            'raised_amount' => isset($validated['raised_amount']) ? (int) $validated['raised_amount'] : 0,
            'highlights' => array_values(array_filter($validated['highlights'] ?? [])),
            'icon_name' => $validated['icon_name'],
            'image_path' => $imagePath,
            'image_alt' => $validated['image_alt'] ?? $validated['title'],
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_published' => true,
        ]);

        return back()->with('success', 'Program created and published.');
    }

    public function updateProgram(Request $request, Program $program): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'hindi_title' => ['nullable', 'string', 'max:200'],
            'category' => ['required', 'in:Religious Seva,Charitable Welfare'],
            'short_description' => ['required', 'string', 'max:600'],
            'short_description_hi' => ['nullable', 'string', 'max:600'],
            'overview' => ['nullable', 'string', 'max:4000'],
            'overview_hi' => ['nullable', 'string', 'max:4000'],
            'schedule' => ['nullable', 'string', 'max:255'],
            'schedule_hi' => ['nullable', 'string', 'max:255'],
            'beneficiaries' => ['nullable', 'string', 'max:255'],
            'beneficiaries_hi' => ['nullable', 'string', 'max:255'],
            'suggested_seva_inr' => ['required', 'integer', 'min:1'],
            'goal_amount' => ['nullable', 'integer', 'min:0'],
            'raised_amount' => ['nullable', 'integer', 'min:0'],
            'highlights' => ['nullable', 'array'],
            'icon_name' => ['required', 'in:flame,utensils,heart,book,stethoscope,sparkles'],
            'image_alt' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['nullable'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $imagePath = $program->image_path;
        if ($request->hasFile('image')) {
            $imagePath = '/storage/'.$request->file('image')->store('programs', 'public');
        }

        $program->update([
            'title' => $validated['title'],
            'hindi_title' => $validated['hindi_title'] ?? null,
            'category' => $validated['category'],
            'short_description' => $validated['short_description'],
            'short_description_hi' => $validated['short_description_hi'] ?? null,
            'overview' => $validated['overview'] ?? $validated['short_description'],
            'overview_hi' => $validated['overview_hi'] ?? null,
            'schedule' => $validated['schedule'] ?? null,
            'schedule_hi' => $validated['schedule_hi'] ?? null,
            'beneficiaries' => $validated['beneficiaries'] ?? null,
            'beneficiaries_hi' => $validated['beneficiaries_hi'] ?? null,
            'suggested_seva_inr' => $validated['suggested_seva_inr'],
            'goal_amount' => array_key_exists('goal_amount', $validated) && (int) ($validated['goal_amount'] ?? 0) > 0
                ? (int) $validated['goal_amount']
                : $program->goal_amount,
            'raised_amount' => array_key_exists('raised_amount', $validated) && $validated['raised_amount'] !== null
                ? (int) $validated['raised_amount']
                : $program->raised_amount,
            'highlights' => array_values(array_filter($validated['highlights'] ?? [])),
            'icon_name' => $validated['icon_name'],
            'image_path' => $imagePath,
            'image_alt' => $validated['image_alt'] ?? $validated['title'],
            'sort_order' => $validated['sort_order'] ?? $program->sort_order,
            'is_published' => filter_var($validated['is_published'] ?? true, FILTER_VALIDATE_BOOLEAN),
        ]);

        return back()->with('success', "Program '{$program->title}' updated.");
    }

    public function destroyProgram(Program $program): RedirectResponse
    {
        $program->delete();

        return back()->with('success', 'Program deleted.');
    }
}
