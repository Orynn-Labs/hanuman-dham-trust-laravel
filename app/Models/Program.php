<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Program extends Model
{
    public const CACHE_KEY = 'public_programs_shared_v1';

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(self::CACHE_KEY));
        static::deleted(fn () => Cache::forget(self::CACHE_KEY));
    }
    protected $fillable = [
        'slug',
        'title',
        'hindi_title',
        'category',
        'short_description',
        'short_description_hi',
        'overview',
        'overview_hi',
        'schedule',
        'schedule_hi',
        'beneficiaries',
        'beneficiaries_hi',
        'suggested_seva_inr',
        'goal_amount',
        'raised_amount',
        'highlights',
        'icon_name',
        'image_path',
        'image_alt',
        'sort_order',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'suggested_seva_inr' => 'integer',
            'goal_amount' => 'integer',
            'raised_amount' => 'integer',
            'highlights' => 'array',
            'sort_order' => 'integer',
            'is_published' => 'boolean',
        ];
    }

    /**
     * Recompute raised_amount on the matching Program campaign from verified donations.
     */
    public static function recordConfirmedDonationForCause(string $cause, int $amount = 0): void
    {
        $program = static::where('title', $cause)->first();
        if (! $program) {
            return;
        }

        $confirmedSum = (int) Donation::where('status', 'receipt_issued')
            ->where('cause', $program->title)
            ->sum('amount');

        $program->update(['raised_amount' => $confirmedSum]);
        Cache::forget(self::CACHE_KEY);
    }
}
