<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipApplication extends Model
{
    protected $fillable = [
        'name',
        'father_or_spouse_name',
        'email',
        'phone',
        'date_of_birth',
        'gender',
        'blood_group',
        'occupation',
        'address',
        'city',
        'state',
        'pincode',
        'membership_tier',
        'seva_interest',
        'photo_path',
        'id_proof_ref',
        'notes',
        'status',
        'admin_remarks',
        'reviewed_by',
        'reviewed_at',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'reviewed_at' => 'datetime',
        ];
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
