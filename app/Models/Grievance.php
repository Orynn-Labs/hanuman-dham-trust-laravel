<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Grievance extends Model
{
    protected $fillable = [
        'ticket_number',
        'complainant_name',
        'email',
        'phone',
        'city',
        'category',
        'subject',
        'description',
        'status',
        'resolution_remarks',
        'reviewed_by',
        'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'resolved_at' => 'datetime',
        ];
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public static function generateTicketNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "HDT-GRV-{$year}-";
        $latest = static::where('ticket_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('ticket_number');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = (int) $matches[1] + 1;
        }

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }

    /**
     * Privacy-safe projection for public status lookup / listing.
     *
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $trimmed = trim($this->complainant_name);
        $parts = preg_split('/\s+/', $trimmed) ?: [$trimmed];
        $maskedName = collect($parts)
            ->map(function (string $part) {
                $len = mb_strlen($part);
                if ($len <= 1) {
                    return '*';
                }

                return mb_substr($part, 0, 1).str_repeat('*', min($len - 1, 5));
            })
            ->implode(' ');

        return [
            'ticket_number' => $this->ticket_number,
            'masked_complainant' => $maskedName,
            'city' => $this->city,
            'category' => $this->category,
            'subject' => $this->subject,
            'status' => $this->status,
            'resolution_remarks' => $this->resolution_remarks,
            'submitted_at' => optional($this->created_at)->format('d M Y'),
            'resolved_at' => optional($this->resolved_at)->format('d M Y'),
        ];
    }
}
