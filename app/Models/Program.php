<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'hindi_title',
        'category',
        'short_description',
        'overview',
        'schedule',
        'beneficiaries',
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
    }
}
