<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = [
        'certificate_number',
        'user_id',
        'recipient_name',
        'recipient_email',
        'title',
        'category',
        'citation',
        'issued_date',
        'status',
        'issued_by',
    ];

    protected function casts(): array
    {
        return [
            'issued_date' => 'date',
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

    public static function generateCertificateNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "HDT-CERT-{$year}-";
        $latest = static::where('certificate_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('certificate_number');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = (int) $matches[1] + 1;
        }

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
