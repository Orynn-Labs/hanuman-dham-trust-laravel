<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PressNote extends Model
{
    protected $fillable = [
        'title',
        'type',
        'source',
        'published_date',
        'summary',
        'attachment_path',
        'attachment_type',
        'external_url',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'published_date' => 'date',
            'is_published' => 'boolean',
        ];
    }
}
