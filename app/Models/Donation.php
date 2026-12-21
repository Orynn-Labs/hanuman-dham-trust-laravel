<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Donation extends Model
{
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
        'donated_at',
        'payment_verified_at',
        'receipt_issued_at',
        'issued_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'gateway_meta' => 'array',
            'show_in_donor_list' => 'boolean',
            'hide_amount_publicly' => 'boolean',
            'donated_at' => 'datetime',
            'payment_verified_at' => 'datetime',
            'receipt_issued_at' => 'datetime',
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

    public function pledge(): BelongsTo
    {
        return $this->belongsTo(DonationPledge::class, 'donation_pledge_id');
    }

    public static function generateReceiptNumber(string $paymentMode = 'online_upi'): string
    {
        $month = (int) now()->format('n');
        $year = (int) now()->format('Y');
        $fyStart = $month >= 4 ? $year : $year - 1;
        $fyEnd = substr((string) ($fyStart + 1), -2);
        $tag = $paymentMode === 'cash' ? 'HDT-CASH' : 'HDT';
        $prefix = "{$tag}/{$fyStart}-{$fyEnd}/";

        $latest = static::where('receipt_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('receipt_number');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = (int) $matches[1] + 1;
        }

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
