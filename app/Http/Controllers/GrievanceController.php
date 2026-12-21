<?php

namespace App\Http\Controllers;

use App\Models\Grievance;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GrievanceController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Grievances/Create');
    }

    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'complainant_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'city' => ['nullable', 'string', 'max:80'],
            'category' => ['required', 'string', 'max:80'],
            'subject' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string', 'max:3000'],
        ]);

        $grievance = Grievance::create([
            ...$validated,
            'ticket_number' => Grievance::generateTicketNumber(),
            'status' => 'Pending',
        ]);

        $mailService->sendGrievanceSubmittedEmails($grievance);

        return redirect()
            ->route('grievances.status', ['ticket' => $grievance->ticket_number])
            ->with(
                'success',
                "Your grievance has been registered under Ticket #{$grievance->ticket_number}. A confirmation email has been sent to your registered email address."
            );
    }

    public function statusLookup(Request $request): Response
    {
        $ticket = strtoupper(trim($request->string('ticket')->toString()));
        $matched = null;

        if ($ticket !== '') {
            $found = Grievance::whereRaw('UPPER(ticket_number) = ?', [$ticket])->first();
            $matched = $found?->toPublicArray();
        }

        $recentList = Grievance::orderByDesc('id')
            ->take(20)
            ->get()
            ->map(fn (Grievance $g) => $g->toPublicArray())
            ->values();

        return Inertia::render('Grievances/Status', [
            'searched' => $ticket !== '',
            'ticketQuery' => $ticket,
            'matchedGrievance' => $matched,
            'recentGrievances' => $recentList,
        ]);
    }
}
