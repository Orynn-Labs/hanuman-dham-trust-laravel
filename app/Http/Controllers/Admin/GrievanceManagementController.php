<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Grievance;
use App\Services\ActionMailService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GrievanceManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->trim()->toString();

        $grievances = Grievance::when(
            $status !== '' && $status !== 'All',
            fn ($q) => $q->where('status', $status)
        )
            ->orderByRaw("CASE status WHEN 'Pending' THEN 0 WHEN 'In Review' THEN 1 WHEN 'Resolved' THEN 2 ELSE 3 END")
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Admin/Grievances', [
            'grievances' => $grievances,
            'selectedStatus' => $status ?: 'All',
        ]);
    }

    public function update(
        Request $request,
        Grievance $grievance,
        ActionMailService $mailService,
    ): RedirectResponse {
        $validated = $request->validate([
            'status' => ['required', 'in:Pending,In Review,Resolved,Closed'],
            'resolution_remarks' => ['nullable', 'string', 'max:2000'],
        ]);

        $newStatus = $validated['status'];

        $grievance->update([
            'status' => $newStatus,
            'resolution_remarks' => $validated['resolution_remarks'] ?? $grievance->resolution_remarks,
            'reviewed_by' => $request->user()->id,
            'resolved_at' => in_array($newStatus, ['Resolved', 'Closed'], true) ? now() : null,
        ]);

        $mailService->sendGrievanceStatusUpdatedEmail($grievance);

        return back()->with('success', "Ticket {$grievance->ticket_number} updated to {$newStatus} and complainant notified.");
    }
}
