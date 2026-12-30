<?php

namespace App\Http\Middleware;

use App\Models\Donation;
use App\Models\Expense;
use App\Models\Grievance;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\Notice;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Support\TrustCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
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
                ->whereIn('audience', ['all_members', 'public'])
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
                })
                ->whereDoesntHave('reads', fn ($q) => $q->where('user_id', $user->id))
                ->count();
        }

        return [
            ...parent::share($request),
            'locale' => app()->getLocale(),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'phone' => $user->phone,
                    'membership_number' => $user->memberProfile?->membership_number,
                    'unread_notices_count' => $unreadNoticesCount,
                    'admin_badges' => $user->isAdmin() ? Cache::remember(
                        'admin_sidebar_badges_v1',
                        now()->addSeconds(60),
                        fn () => [
                            'applications' => MembershipApplication::where('status', 'pending')->count(),
                            'renewals' => MembershipRenewal::where('status', 'pending')->count(),
                            'donations' => Donation::whereIn('status', ['pledged', 'payment_pending'])->count(),
                            'expenses' => Expense::where('status', 'pending_approval')->count(),
                            'grievances' => Grievance::whereIn('status', ['Pending', 'In Review'])->count(),
                        ]
                    ) : null,
                ] : null,
            ],
            'siteSettings' => fn () => SiteSetting::publicSettings(),
            'programs' => fn () => $this->resolvePrograms(),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
                'pledge' => fn () => $request->session()->get('pledge'),
                'issued_profile_id' => fn () => $request->session()->get('issued_profile_id'),
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function resolvePrograms(): array
    {
        return Cache::remember(Program::CACHE_KEY, now()->addMinutes(10), function (): array {
            $dbPrograms = Program::where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($dbPrograms->isNotEmpty()) {
                $donationStats = Donation::where('status', 'receipt_issued')
                    ->selectRaw('cause, COUNT(*) as donor_count, SUM(amount) as total_amount')
                    ->groupBy('cause')
                    ->get()
                    ->keyBy('cause');

                return $dbPrograms->map(function (Program $p) use ($donationStats) {
                    $stat = $donationStats->get($p->title);
                    $confirmedSum = (int) ($stat?->total_amount ?? 0);

                    return [
                        'id' => $p->id,
                        'slug' => $p->slug,
                        'title' => $p->title,
                        'hindiTitle' => $p->hindi_title ?? '',
                        'category' => $p->category,
                        'shortDescription' => $p->short_description,
                        'shortDescriptionHi' => $p->short_description_hi ?? '',
                        'overview' => $p->overview ?: $p->short_description,
                        'overviewHi' => $p->overview_hi ?? '',
                        'schedule' => $p->schedule ?? '',
                        'scheduleHi' => $p->schedule_hi ?? '',
                        'beneficiaries' => $p->beneficiaries ?? '',
                        'beneficiariesHi' => $p->beneficiaries_hi ?? '',
                        'suggestedSevaInr' => $p->suggested_seva_inr,
                        'goalAmount' => $p->goal_amount,
                        'raisedAmount' => max((int) $p->raised_amount, $confirmedSum),
                        'donorCount' => (int) ($stat?->donor_count ?? 0),
                        'highlights' => $p->highlights ?? [],
                        'iconName' => $p->icon_name,
                        'image' => $p->image_path ?: '/images/program-nitya-pooja.jpg',
                        'imageAlt' => $p->image_alt ?: $p->title,
                    ];
                })->all();
            }

            return collect(TrustCatalog::programs())->map(fn (array $item, string $slug) => [
                'slug' => $slug,
                'title' => $item['title'],
                'hindiTitle' => '',
                'category' => 'Religious Seva',
                'shortDescription' => $item['description'],
                'overview' => $item['description'],
                'schedule' => '',
                'beneficiaries' => '',
                'suggestedSevaInr' => 1100,
                'highlights' => [],
                'iconName' => 'flame',
                'image' => $item['image'],
                'imageAlt' => $item['title'],
            ])->values()->all();
        });
    }
}
