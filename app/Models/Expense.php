<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class Expense extends Model
{
    public const CATEGORIES = [
        'Annadan & Bhandara',
        'Gau Seva & Fodder',
        'Mandir Nitya Pooja',
        'Electricity & Utilities',
        'Staff / Pujari Dakshina',
        'Maintenance & Repairs',
        'Medical Camp',
        'Education & Shiksha Kits',
        'Festival & Mahotsav',
        'Printing & Stationery',
        'Travel & Logistics',
        'Administrative / Bank Charges',
        'Other',
    ];

    public const PAYMENT_MODES = [
        'cash' => 'Cash',
        'upi' => 'UPI',
        'bank_transfer' => 'Bank Transfer (NEFT/RTGS/IMPS)',
        'cheque' => 'Cheque',
        'card' => 'Card',
    ];

    protected $fillable = [
        'voucher_number',
        'title',
        'category',
        'program_id',
        'vendor_name',
        'vendor_phone',
        'amount',
        'payment_mode',
        'reference_number',
        'expense_date',
        'paid_by',
        'description',
        'bill_attachment_path',
        'status',
        'recorded_by',
        'approved_by',
        'approved_at',
        'cancelled_by',
        'cancelled_at',
        'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'expense_date' => 'date',
            'approved_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function canceller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function bucket(): string
    {
        return $this->payment_mode === 'cash' ? 'cash' : 'bank';
    }

    /**
     * Generate a concurrency-safe sequential expense voucher number via receipt_sequences.
     */
    public static function generateVoucherNumber(): string
    {
        $month = (int) now()->format('n');
        $year = (int) now()->format('Y');
        $fyStart = $month >= 4 ? $year : $year - 1;
        $fyEnd = substr((string) ($fyStart + 1), -2);
        $prefix = "HDT-EXP/{$fyStart}-{$fyEnd}/";

        return DB::transaction(function () use ($prefix): string {
            $seq = DB::table('receipt_sequences')
                ->where('prefix', $prefix)
                ->lockForUpdate()
                ->first();

            $maxExisting = 0;
            $existingNumbers = static::where('voucher_number', 'like', "{$prefix}%")
                ->pluck('voucher_number');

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
