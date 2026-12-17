<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DonationPledge extends Model
{
    protected $fillable = [
        'amount',
        'frequency',
        'cause',
    ];
}
