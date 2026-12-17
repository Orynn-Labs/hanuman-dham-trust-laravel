<?php

namespace App\Http\Controllers;

use App\Models\DonationPledge;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DonationPledgeController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:101', 'max:10000000'],
            'frequency' => ['required', 'in:One-Time,Monthly'],
            'cause' => ['required', 'string', 'max:180'],
        ]);

        $pledge = DonationPledge::create($validated);

        return back()->with('pledge', [
            'id' => $pledge->id,
            'amount' => $pledge->amount,
            'frequency' => $pledge->frequency,
            'cause' => $pledge->cause,
        ]);
    }
}
