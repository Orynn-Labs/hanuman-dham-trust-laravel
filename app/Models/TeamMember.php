<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $fillable = [
        'name',
        'name_hi',
        'designation',
        'designation_hi',
        'role_group',
        'bio',
        'bio_hi',
        'photo_path',
        'phone',
        'email',
        'sort_order',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_published' => 'boolean',
        ];
    }
}
