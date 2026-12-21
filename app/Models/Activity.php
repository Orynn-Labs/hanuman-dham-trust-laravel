<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    protected $fillable = [
        'title',
        'title_hi',
        'slug',
        'category',
        'summary',
        'summary_hi',
        'body',
        'body_hi',
        'activity_date',
        'location',
        'location_hi',
        'image_path',
        'beneficiaries_count',
        'is_featured',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'activity_date' => 'date',
            'beneficiaries_count' => 'integer',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
        ];
    }
}
