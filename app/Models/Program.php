<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'hindi_title',
        'category',
        'short_description',
        'overview',
        'schedule',
        'beneficiaries',
        'suggested_seva_inr',
        'highlights',
        'icon_name',
        'image_path',
        'image_alt',
        'sort_order',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'suggested_seva_inr' => 'integer',
            'highlights' => 'array',
            'sort_order' => 'integer',
            'is_published' => 'boolean',
        ];
    }
}
