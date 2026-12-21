<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class Donation extends Model
{
    protected $hidden = [
        'gateway_signature',
    ];

    protected $fillable = [
        'donation_pledge_id',
        'user_id',
        'receipt_number',
        'donor_name',
        'donor_email',
        'donor_phone',
        'donor_address',
        'donor_city',
        'donor_pan',
        'amount',
        'frequency',
        'cause',
        'payment_mode',
        'gateway',
        'gateway_order_id',
        'gateway_payment_id',
        'gateway_signature',
        'gateway_method',
        'gateway_status',
        'gateway_meta',
        'transaction_ref',
        'cash_book_ref',
        'collected_by',
        'notes',
        'status',
        'show_in_donor_list',
        'hide_amount_publicly',
        'is_anonymous',
        'donated_at',
        'payment_verified_at',
        'receipt_issued_at',
        'cancelled_at',
        'cancelled_by',
        'cancellation_reason',
        'refund_id',
        'refund_amount',
        'replaces_receipt_id',
        'issued_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'refund_amount' => 'integer',
            'gateway_meta' => 'array',
            'show_in_donor_list' => 'boolean',
            'hide_amount_publicly' => 'boolean',
            'is_anonymous' => 'boolean',
            'donated_at' => 'datetime',
            'payment_verified_at' => 'datetime',
            'receipt_issued_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function issuer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issued_by');
    }

    public function canceller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    public function pledge(): BelongsTo
    {
        return $this->belongsTo(DonationPledge::class, 'donation_pledge_id');
    }

    /**
     * Generate a concurrency-safe sequential receipt number using receipt_sequences.
     */
    public static function generateReceiptNumber(string $paymentMode = 'online_upi'): string
    {
        $month = (int) now()->format('n');
        $year = (int) now()->format('Y');
        $fyStart = $month >= 4 ? $year : $year - 1;
        $fyEnd = substr((string) ($fyStart + 1), -2);
        $tag = $paymentMode === 'cash' ? 'HDT-CASH' : 'HDT';
        $prefix = "{$tag}/{$fyStart}-{$fyEnd}/";

        return DB::transaction(function () use ($prefix): string {
            $seq = DB::table('receipt_sequences')
                ->where('prefix', $prefix)
                ->lockForUpdate()
                ->first();

            $maxExisting = 0;
            $existingNumbers = static::where('receipt_number', 'like', "{$prefix}%")
                ->pluck('receipt_number');

            foreach ($existingNumbers as $num) {
                if (is_string($num) && preg_match('/(\d+)$/', $num, $matches)) {
                    $maxExisting = max($maxExisting, (int) $matches[1]);
                }
            }

            if (! $seq) {
                $next = $maxExisting + 1;
                DB::table('receipt_sequences')->insert([
                    'prefix' => $prefix,
                    'last_number' => $next,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                $next = max((int) $seq->last_number, $maxExisting) + 1;
                DB::table('receipt_sequences')
                    ->where('prefix', $prefix)
                    ->update([
                        'last_number' => $next,
                        'updated_at' => now(),
                    ]);
            }

            return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
        });
    }
}
