<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppointmentLetter extends Model
{
    protected $fillable = [
        'user_id',
        'letter_number',
        'role_title',
        'department',
        'effective_date',
        'valid_until',
        'terms_summary',
        'status',
        'issued_by',
        'issued_at',
    ];

    protected function casts(): array
    {
        return [
            'effective_date' => 'date',
            'valid_until' => 'date',
            'issued_at' => 'datetime',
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

    public static function generateLetterNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "HDT-APT-{$year}-";
        $latest = static::where('letter_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('letter_number');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = (int) $matches[1] + 1;
        }

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
