<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MemberProfile extends Model
{
    protected $fillable = [
        'user_id',
        'membership_number',
        'membership_tier',
        'designation',
        'father_or_spouse_name',
        'date_of_birth',
        'gender',
        'blood_group',
        'occupation',
        'address',
        'city',
        'state',
        'pincode',
        'photo_path',
        'valid_from',
        'valid_until',
        'id_card_status',
        'id_card_issued_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'valid_from' => 'date',
            'valid_until' => 'date',
            'id_card_issued_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function renewals(): HasMany
    {
        return $this->hasMany(MembershipRenewal::class);
    }

    public static function generateMembershipNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "HDT-MEM-{$year}-";
        $latest = static::where('membership_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('membership_number');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = (int) $matches[1] + 1;
        }

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
