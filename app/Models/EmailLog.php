<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailLog extends Model
{
    protected $fillable = [
        'action_name',
        'mailable_class',
        'recipient_email',
        'recipient_name',
        'subject',
        'status',
        'error_message',
        'related_type',
        'related_id',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
        ];
    }
}
