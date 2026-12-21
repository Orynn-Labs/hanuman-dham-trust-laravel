<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\User;
use App\Services\ActionMailService;
use App\Services\AuditLogService;
use App\Services\DocumentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CertificateManagementController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Certificates', [
            'certificates' => Certificate::with('user:id,name,email')
                ->orderByDesc('issued_date')
                ->orderByDesc('id')
                ->get(),
            'members' => User::where('role', 'member')
                ->where('is_active', true)
                ->with('memberProfile:id,user_id,membership_number')
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
        ]);
    }

    public function store(Request $request, ActionMailService $mailService): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['nullable', Rule::exists('users', 'id')->where('role', 'member')],
            'recipient_name' => ['required_without:user_id', 'nullable', 'string', 'max:160'],
            'recipient_email' => ['nullable', 'email', 'max:160'],
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'citation' => ['required', 'string', 'max:2000'],
            'issued_date' => ['required', 'date'],
        ]);

        $member = ! empty($validated['user_id'])
            ? User::find($validated['user_id'])
            : null;

        $recipientName = trim((string) ($validated['recipient_name'] ?? '')) ?: $member?->name;
        $recipientEmail = trim((string) ($validated['recipient_email'] ?? '')) ?: $member?->email;

        $certificate = Certificate::create([
            'certificate_number' => Certificate::generateCertificateNumber(),
            'user_id' => $member?->id,
            'recipient_name' => $recipientName,
            'recipient_email' => $recipientEmail ?: null,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'citation' => $validated['citation'],
            'issued_date' => $validated['issued_date'],
            'status' => 'active',
            'issued_by' => $request->user()->id,
        ]);

        $mailService->sendCertificateIssuedEmail($certificate);
        AuditLogService::record(
            action: 'certificate.issued',
            description: "Issued certificate {$certificate->certificate_number} to {$certificate->recipient_name}",
            subject: $certificate,
            newValues: ['certificate_number' => $certificate->certificate_number, 'title' => $certificate->title],
        );

        return back()->with('success', "Certificate {$certificate->certificate_number} issued to {$certificate->recipient_name}.");
    }

    public function toggle(Request $request, Certificate $certificate): RedirectResponse
    {
        $nextStatus = $certificate->status === 'active' ? 'revoked' : 'active';
        $reason = $request->string('reason')->trim()->toString() ?: null;

        $certificate->update([
            'status' => $nextStatus,
            'revoked_at' => $nextStatus === 'revoked' ? now() : null,
            'revoked_by' => $nextStatus === 'revoked' ? $request->user()->id : null,
            'revocation_reason' => $nextStatus === 'revoked' ? $reason : null,
        ]);

        AuditLogService::record(
            action: "certificate.{$nextStatus}",
            description: "Certificate {$certificate->certificate_number} marked {$nextStatus}",
            subject: $certificate,
            newValues: ['status' => $nextStatus, 'reason' => $reason],
        );

        return back()->with('success', "Certificate {$certificate->certificate_number} marked as {$nextStatus}.");
    }

    public function downloadPdf(
        Request $request,
        Certificate $certificate,
        DocumentService $documents,
    ): HttpResponse {
        $pdf = $documents->certificatePdf($certificate);
        $filename = "Certificate-{$certificate->certificate_number}.pdf";

        return $request->boolean('preview')
            ? $pdf->stream($filename)
            : $pdf->download($filename);
    }
}
