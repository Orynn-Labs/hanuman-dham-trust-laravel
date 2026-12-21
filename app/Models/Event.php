<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'title',
        'title_hi',
        'slug',
        'category',
        'summary',
        'summary_hi',
        'description',
        'description_hi',
        'event_date',
        'start_time',
        'end_time',
        'venue',
        'venue_hi',
        'banner_path',
        'is_featured',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
            'is_featured' => 'boolean',
        ];
    }
}
