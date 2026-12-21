<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Notice extends Model
{
    protected $fillable = [
        'title',
        'title_hi',
        'body',
        'body_hi',
        'category',
        'audience',
        'is_pinned',
        'is_public',
        'attachment_path',
        'published_at',
        'expires_at',
        'email_sent_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
            'is_public' => 'boolean',
            'published_at' => 'datetime',
            'expires_at' => 'datetime',
            'email_sent_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reads(): HasMany
    {
        return $this->hasMany(NoticeRead::class);
    }
}
