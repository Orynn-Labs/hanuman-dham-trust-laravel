<?php

namespace App\Services;

use App\Mail\TrustActionMail;
use App\Models\AppointmentLetter;
use App\Models\Certificate;
use App\Models\Donation;
use App\Models\EmailLog;
use App\Models\Grievance;
use App\Models\Inquiry;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\MembershipRenewal;
use App\Models\Notice;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ActionMailService
{
    public function __construct(private readonly DocumentService $documents) {}

    public function adminEmail(): string
    {
        $settings = SiteSetting::getJson('donation_settings');

        return $settings['admin_notification_email'] ?? 'seva@hanumandhamtrust.org';
    }

    public function sendInquiryEmails(Inquiry $inquiry): void
    {
        $this->deliver(
            actionName: 'inquiry_confirmation',
            recipientEmail: $inquiry->email,
            recipientName: $inquiry->name,
            mail: new TrustActionMail(
                actionName: 'inquiry_confirmation',
                mailSubject: 'Seva & Inquiry Received — Hanuman Dham Trust',
                heading: 'Thank You for Connecting With Hanuman Dham Trust',
                greeting: "Namaste {$inquiry->name},",
                lines: [
                    'We have received your seva / inquiry submission. Our Madhinath, Bareilly coordinators will respond to you shortly.',
                ],
                details: [
                    'Interest / Topic' => $inquiry->interest,
                    'Phone' => $inquiry->phone ?: 'Not provided',
                    'Message' => $inquiry->message,
                ],
                ctaLabel: 'Visit Our Website',
                ctaUrl: url('/contact'),
            ),
            relatedType: Inquiry::class,
            relatedId: $inquiry->id,
        );

        $this->deliver(
            actionName: 'inquiry_admin_alert',
            recipientEmail: $this->adminEmail(),
            recipientName: 'Trust Admin',
            mail: new TrustActionMail(
                actionName: 'inquiry_admin_alert',
                mailSubject: "New Inquiry from {$inquiry->name} ({$inquiry->interest})",
                heading: 'New Website Inquiry Received',
                greeting: 'Admin Team,',
                lines: ['A visitor has submitted an inquiry on the website.'],
                details: [
                    'Name' => $inquiry->name,
                    'Email' => $inquiry->email,
                    'Phone' => $inquiry->phone ?: 'N/A',
                    'Interest' => $inquiry->interest,
                    'Message' => $inquiry->message,
                ],
                ctaLabel: 'Open Admin Inquiries',
                ctaUrl: route('admin.inquiries.index'),
            ),
            relatedType: Inquiry::class,
            relatedId: $inquiry->id,
        );
    }

    public function sendDonationPledgeEmails(Donation $donation): void
    {
        if ($donation->donor_email) {
            $this->deliver(
                actionName: 'donation_pledge_received',
                recipientEmail: $donation->donor_email,
                recipientName: $donation->donor_name,
                mail: new TrustActionMail(
                    actionName: 'donation_pledge_received',
                    mailSubject: "Seva Sankalp Noted (₹{$donation->amount}) — Hanuman Dham Trust",
                    heading: 'Thank You for Your Seva Sankalp',
                    greeting: "Jai Shri Ram {$donation->donor_name},",
                    lines: [
                        'Your donation pledge has been recorded. Once your UPI or bank transfer is verified by the Trust office, your official Section 354(4) Donation Receipt will be emailed to you.',
                    ],
                    details: [
                        'Reference ID' => "#{$donation->id}",
                        'Amount' => '₹'.number_format($donation->amount),
                        'Frequency' => $donation->frequency,
                        'Cause / Seva' => $donation->cause,
                        'Transaction Ref' => $donation->transaction_ref ?: 'Pending confirmation',
                    ],
                    ctaLabel: 'View Donation Details',
                    ctaUrl: url('/donate'),
                ),
                relatedType: Donation::class,
                relatedId: $donation->id,
            );
        }

        $this->deliver(
            actionName: 'donation_pledge_admin_alert',
            recipientEmail: $this->adminEmail(),
            recipientName: 'Trust Admin',
            mail: new TrustActionMail(
                actionName: 'donation_pledge_admin_alert',
                mailSubject: "New Donation Pledge: ₹{$donation->amount} by {$donation->donor_name}",
                heading: 'New Seva Pledge Submitted',
                greeting: 'Admin Team,',
                lines: ['Please verify the transfer and issue the official donation receipt.'],
                details: [
                    'Donor' => $donation->donor_name,
                    'Email' => $donation->donor_email ?: 'N/A',
                    'Phone' => $donation->donor_phone ?: 'N/A',
                    'Amount' => '₹'.number_format($donation->amount),
                    'Cause' => $donation->cause,
                    'Transaction Ref' => $donation->transaction_ref ?: 'Not entered',
                ],
                ctaLabel: 'Manage Donations',
                ctaUrl: route('admin.donations.index'),
            ),
            relatedType: Donation::class,
            relatedId: $donation->id,
        );
    }

    public function sendDonationReceiptEmail(Donation $donation): void
    {
        if (! $donation->donor_email) {
            return;
        }

        $pdfBinary = $this->documents->donationReceiptPdf($donation)->output();
        $actionName = $donation->payment_mode === 'cash' ? 'cash_donation_receipt_issued' : 'donation_receipt_issued';
        $safeFilename = str_replace('/', '-', (string) $donation->receipt_number).'.pdf';

        $this->deliver(
            actionName: $actionName,
            recipientEmail: $donation->donor_email,
            recipientName: $donation->donor_name,
            mail: new TrustActionMail(
                actionName: $actionName,
                mailSubject: "Official Donation Receipt ({$donation->receipt_number}) — Hanuman Dham Trust",
                heading: 'Official Section 354(4) Donation Receipt',
                greeting: "Jai Shri Ram {$donation->donor_name},",
                lines: [
                    'With deep gratitude, please find attached your official Donation Receipt from Shri Rameshwar Hanuman Dham Mandir Trust.',
                ],
                details: [
                    'Receipt No.' => (string) $donation->receipt_number,
                    'Amount' => '₹'.number_format($donation->amount),
                    'Payment Mode' => strtoupper(str_replace('_', ' ', $donation->payment_mode)),
                    'Seva / Purpose' => $donation->cause,
                    'Donation Date' => optional($donation->donated_at)->format('d M Y') ?? now()->format('d M Y'),
                ],
                ctaLabel: 'Verify Receipt Online',
                ctaUrl: route('verify.receipt', ['receiptNumber' => $donation->receipt_number]),
                pdfBinary: $pdfBinary,
                pdfFilename: "Receipt-{$safeFilename}",
            ),
            relatedType: Donation::class,
            relatedId: $donation->id,
        );
    }

    public function sendMembershipApplicationEmails(MembershipApplication $application): void
    {
        $this->deliver(
            actionName: 'membership_application_received',
            recipientEmail: $application->email,
            recipientName: $application->name,
            mail: new TrustActionMail(
                actionName: 'membership_application_received',
                mailSubject: 'Membership Application Received — Hanuman Dham Trust',
                heading: 'Membership Application Submitted',
                greeting: "Namaste {$application->name},",
                lines: [
                    'Thank you for applying to become a member of Shri Rameshwar Hanuman Dham Mandir Trust.',
                    'Our committee will review your application and notify you once your membership and ready-made ID card are approved.',
                ],
                details: [
                    'Application ID' => "#{$application->id}",
                    'Requested Tier' => $application->membership_tier,
                    'City' => "{$application->city}, {$application->state}",
                ],
            ),
            relatedType: MembershipApplication::class,
            relatedId: $application->id,
        );

        $this->deliver(
            actionName: 'membership_application_admin_alert',
            recipientEmail: $this->adminEmail(),
            recipientName: 'Trust Admin',
            mail: new TrustActionMail(
                actionName: 'membership_application_admin_alert',
                mailSubject: "New Membership Application: {$application->name}",
                heading: 'New Membership Application Pending Review',
                greeting: 'Admin Team,',
                lines: ['A new membership application has been submitted on the website.'],
                details: [
                    'Applicant' => $application->name,
                    'Email' => $application->email,
                    'Phone' => $application->phone,
                    'Tier' => $application->membership_tier,
                    'City' => $application->city,
                ],
                ctaLabel: 'Review Applications',
                ctaUrl: route('admin.applications.index'),
            ),
            relatedType: MembershipApplication::class,
            relatedId: $application->id,
        );
    }

    public function sendMembershipApprovedEmail(User $member, MemberProfile $profile, ?string $temporaryPassword = null): void
    {
        $details = [
            'Membership Number' => $profile->membership_number,
            'Tier' => $profile->membership_tier,
            'Designation' => $profile->designation,
            'Portal Email' => $member->email,
        ];

        if ($temporaryPassword) {
            $details['Temporary Password'] = $temporaryPassword;
        }

        $pdfBinary = $profile->id_card_status === 'issued'
            ? $this->documents->idCardPdf($profile)->output()
            : null;

        $this->deliver(
            actionName: 'membership_approved',
            recipientEmail: $member->email,
            recipientName: $member->name,
            mail: new TrustActionMail(
                actionName: 'membership_approved',
                mailSubject: "Welcome! Membership Approved ({$profile->membership_number}) — Hanuman Dham Trust",
                heading: 'Your Trust Membership Has Been Approved',
                greeting: "Jai Shri Ram {$member->name},",
                lines: [
                    'Congratulations! Your membership with Shri Rameshwar Hanuman Dham Mandir Trust has been approved.',
                    'You can sign in to the Member Portal anytime to view notices, download your ready-made ID Card, and access Appointment Letters.',
                ],
                details: $details,
                ctaLabel: 'Open Member Login',
                ctaUrl: route('member.login'),
                pdfBinary: $pdfBinary,
                pdfFilename: $pdfBinary ? "ID-Card-{$profile->membership_number}.pdf" : null,
            ),
            relatedType: MemberProfile::class,
            relatedId: $profile->id,
        );
    }

    public function sendIdCardIssuedEmail(MemberProfile $profile): void
    {
        $profile->loadMissing('user');
        $member = $profile->user;
        if (! $member) {
            return;
        }

        $pdfBinary = $this->documents->idCardPdf($profile)->output();

        $this->deliver(
            actionName: 'id_card_issued',
            recipientEmail: $member->email,
            recipientName: $member->name,
            mail: new TrustActionMail(
                actionName: 'id_card_issued',
                mailSubject: "Your Ready-Made Member ID Card ({$profile->membership_number}) — Hanuman Dham Trust",
                heading: 'Official Member ID Card Issued',
                greeting: "Namaste {$member->name},",
                lines: [
                    'Your ready-made digital & printable Member Identity Card is now issued and attached to this email.',
                ],
                details: [
                    'Membership ID' => $profile->membership_number,
                    'Designation' => $profile->designation,
                    'Valid Until' => optional($profile->valid_until)->format('d M Y') ?? 'Active',
                ],
                ctaLabel: 'View ID Card in Member Portal',
                ctaUrl: route('member.id-card'),
                pdfBinary: $pdfBinary,
                pdfFilename: "ID-Card-{$profile->membership_number}.pdf",
            ),
            relatedType: MemberProfile::class,
            relatedId: $profile->id,
        );
    }

    public function sendAppointmentLetterEmail(AppointmentLetter $letter): void
    {
        $letter->loadMissing('user');
        $member = $letter->user;
        if (! $member) {
            return;
        }

        $pdfBinary = $this->documents->appointmentLetterPdf($letter)->output();

        $this->deliver(
            actionName: 'appointment_letter_issued',
            recipientEmail: $member->email,
            recipientName: $member->name,
            mail: new TrustActionMail(
                actionName: 'appointment_letter_issued',
                mailSubject: "Official Appointment Letter ({$letter->letter_number}) — Hanuman Dham Trust",
                heading: 'Official Letter of Appointment Issued',
                greeting: "Jai Shri Ram {$member->name},",
                lines: [
                    "We are pleased to issue your official Appointment Letter as {$letter->role_title}.",
                    'The signed PDF copy is attached and also available in your Member Portal.',
                ],
                details: [
                    'Letter Number' => $letter->letter_number,
                    'Role / Designation' => $letter->role_title,
                    'Effective Date' => optional($letter->effective_date)->format('d M Y') ?? '',
                ],
                ctaLabel: 'View Appointment Letters',
                ctaUrl: route('member.appointment-letters'),
                pdfBinary: $pdfBinary,
                pdfFilename: "Appointment-Letter-{$letter->letter_number}.pdf",
            ),
            relatedType: AppointmentLetter::class,
            relatedId: $letter->id,
        );
    }

    public function sendNoticeBroadcast(Notice $notice): int
    {
        $members = User::where('role', 'member')
            ->where('is_active', true)
            ->get();

        $count = 0;
        foreach ($members as $member) {
            $this->deliver(
                actionName: 'member_notice_published',
                recipientEmail: $member->email,
                recipientName: $member->name,
                mail: new TrustActionMail(
                    actionName: 'member_notice_published',
                    mailSubject: "[{$notice->category}] {$notice->title} — Hanuman Dham Trust",
                    heading: $notice->title,
                    greeting: "Namaste {$member->name},",
                    lines: [$notice->body],
                    details: [
                        'Category' => $notice->category,
                        'Published' => optional($notice->published_at)->format('d M Y, h:i A') ?? now()->format('d M Y'),
                    ],
                    ctaLabel: 'Open Member Notice Board',
                    ctaUrl: route('member.notices'),
                ),
                relatedType: Notice::class,
                relatedId: $notice->id,
            );
            $count++;
        }

        $notice->update(['email_sent_at' => now()]);

        return $count;
    }

    public function sendMembershipRenewalSubmittedEmails(MembershipRenewal $renewal): void
    {
        $renewal->loadMissing(['user', 'memberProfile']);
        $user = $renewal->user;
        $profile = $renewal->memberProfile;
        if (! $user || ! $profile) {
            return;
        }

        if ($user->email) {
            $this->deliver(
                actionName: 'membership_renewal_submitted',
                recipientEmail: $user->email,
                recipientName: $user->name,
                mail: new TrustActionMail(
                    actionName: 'membership_renewal_submitted',
                    mailSubject: "Membership Renewal Request Received ({$profile->membership_number})",
                    heading: 'Membership Renewal Request Submitted',
                    greeting: "Jai Shri Ram {$user->name},",
                    lines: [
                        'Your request to renew your Shri Rameshwar Hanuman Dham Mandir Trust membership has been logged for Admin review.',
                    ],
                    details: [
                        'Membership ID' => $profile->membership_number,
                        'Requested Extension' => "{$renewal->requested_years} Year(s)",
                        'Current Valid Until' => optional($profile->valid_until)->format('d M Y') ?? 'Not set',
                        'Reference / UTR' => $renewal->transaction_ref ?: 'N/A',
                    ],
                    ctaLabel: 'Open Member Portal',
                    ctaUrl: route('member.dashboard'),
                ),
                relatedType: MembershipRenewal::class,
                relatedId: $renewal->id,
            );
        }

        $this->deliver(
            actionName: 'membership_renewal_admin_alert',
            recipientEmail: $this->adminEmail(),
            recipientName: 'Trust Admin',
            mail: new TrustActionMail(
                actionName: 'membership_renewal_admin_alert',
                mailSubject: "New Membership Renewal Request: {$user->name} ({$profile->membership_number})",
                heading: 'Membership Renewal Request Pending Review',
                greeting: 'Admin Team,',
                lines: ['Please review and approve or reject the renewal request below.'],
                details: [
                    'Member Name' => $user->name,
                    'Membership ID' => $profile->membership_number,
                    'Requested Years' => (string) $renewal->requested_years,
                    'Reference / UTR' => $renewal->transaction_ref ?: 'Not entered',
                ],
                ctaLabel: 'Review Member Renewals',
                ctaUrl: route('admin.renewals.index'),
            ),
            relatedType: MembershipRenewal::class,
            relatedId: $renewal->id,
        );
    }

    public function sendMembershipRenewalStatusEmail(MembershipRenewal $renewal, bool $approved): void
    {
        $renewal->loadMissing(['user', 'memberProfile']);
        $user = $renewal->user;
        $profile = $renewal->memberProfile;
        if (! $user || ! $profile || ! $user->email) {
            return;
        }

        $actionName = $approved ? 'membership_renewal_approved' : 'membership_renewal_rejected';

        $this->deliver(
            actionName: $actionName,
            recipientEmail: $user->email,
            recipientName: $user->name,
            mail: new TrustActionMail(
                actionName: $actionName,
                mailSubject: $approved
                    ? "Membership Renewed ({$profile->membership_number}) — Hanuman Dham Trust"
                    : "Membership Renewal Update ({$profile->membership_number}) — Hanuman Dham Trust",
                heading: $approved ? 'Membership Renewal Approved' : 'Membership Renewal Update',
                greeting: "Jai Shri Ram {$user->name},",
                lines: $approved
                    ? [
                        'Your membership with Shri Rameshwar Hanuman Dham Mandir Trust has been renewed. Your updated validity is now live on your ID card and QR verification page.',
                    ]
                    : [
                        'Your membership renewal request could not be approved at this time. Please review the remarks below or contact the Trust office.',
                    ],
                details: [
                    'Membership ID' => $profile->membership_number,
                    'Status' => strtoupper($renewal->status),
                    'Valid Until' => optional($profile->valid_until)->format('d M Y') ?? 'N/A',
                    'Admin Remarks' => $renewal->admin_remarks ?: ($approved ? 'Renewed and verified.' : 'Please contact office.'),
                ],
                ctaLabel: $approved ? 'Verify Updated ID Card' : 'Open Member Portal',
                ctaUrl: $approved
                    ? route('verify.member', ['membershipNumber' => $profile->membership_number])
                    : route('member.dashboard'),
            ),
            relatedType: MembershipRenewal::class,
            relatedId: $renewal->id,
        );
    }

    public function sendGrievanceSubmittedEmails(Grievance $grievance): void
    {
        $this->deliver(
            actionName: 'grievance_submitted',
            recipientEmail: $grievance->email,
            recipientName: $grievance->complainant_name,
            mail: new TrustActionMail(
                actionName: 'grievance_submitted',
                mailSubject: "Grievance Registered ({$grievance->ticket_number}) — Hanuman Dham Trust",
                heading: 'Complaint / Grievance Ticket Registered',
                greeting: "Namaste {$grievance->complainant_name},",
                lines: [
                    'Your concern has been formally logged by Shri Rameshwar Hanuman Dham Mandir Trust Administration. Please save your ticket number below to track status updates online.',
                ],
                details: [
                    'Ticket Number' => $grievance->ticket_number,
                    'Category' => $grievance->category,
                    'Subject' => $grievance->subject,
                    'Status' => $grievance->status,
                ],
                ctaLabel: 'Track Complaint Status',
                ctaUrl: route('grievances.status', ['ticket' => $grievance->ticket_number]),
            ),
            relatedType: Grievance::class,
            relatedId: $grievance->id,
        );

        $this->deliver(
            actionName: 'grievance_admin_alert',
            recipientEmail: $this->adminEmail(),
            recipientName: 'Trust Admin',
            mail: new TrustActionMail(
                actionName: 'grievance_admin_alert',
                mailSubject: "New Grievance Ticket {$grievance->ticket_number}: {$grievance->subject}",
                heading: 'New Complaint / Grievance Submitted',
                greeting: 'Admin Team,',
                lines: [$grievance->description],
                details: [
                    'Ticket Number' => $grievance->ticket_number,
                    'Complainant' => $grievance->complainant_name,
                    'Email' => $grievance->email,
                    'Phone' => $grievance->phone ?: 'N/A',
                    'Category' => $grievance->category,
                ],
                ctaLabel: 'Review in Admin Console',
                ctaUrl: route('admin.grievances.index'),
            ),
            relatedType: Grievance::class,
            relatedId: $grievance->id,
        );
    }

    public function sendGrievanceStatusUpdatedEmail(Grievance $grievance): void
    {
        $this->deliver(
            actionName: 'grievance_status_updated',
            recipientEmail: $grievance->email,
            recipientName: $grievance->complainant_name,
            mail: new TrustActionMail(
                actionName: 'grievance_status_updated',
                mailSubject: "Ticket {$grievance->ticket_number} Status Update ({$grievance->status})",
                heading: "Grievance Status Updated: {$grievance->status}",
                greeting: "Namaste {$grievance->complainant_name},",
                lines: [
                    'The Trust Administration has updated the status of your grievance ticket.',
                ],
                details: [
                    'Ticket Number' => $grievance->ticket_number,
                    'Subject' => $grievance->subject,
                    'New Status' => $grievance->status,
                    'Resolution Remarks' => $grievance->resolution_remarks ?: 'Reviewed by Trust Administration.',
                ],
                ctaLabel: 'View Ticket Status',
                ctaUrl: route('grievances.status', ['ticket' => $grievance->ticket_number]),
            ),
            relatedType: Grievance::class,
            relatedId: $grievance->id,
        );
    }

    public function resendLog(EmailLog $log): EmailLog
    {
        $this->deliver(
            actionName: $log->action_name,
            recipientEmail: $log->recipient_email,
            recipientName: $log->recipient_name,
            mail: new TrustActionMail(
                actionName: $log->action_name,
                mailSubject: $log->subject,
                heading: $log->subject,
                greeting: $log->recipient_name ? "Namaste {$log->recipient_name}," : 'Namaste,',
                lines: ['This is a resent notification from Shri Rameshwar Hanuman Dham Mandir Trust. Please sign in to the portal for full details.'],
                ctaLabel: 'Open Website',
                ctaUrl: url('/'),
            ),
            relatedType: $log->related_type,
            relatedId: $log->related_id,
        );

        return $log;
    }

    private function deliver(
        string $actionName,
        string $recipientEmail,
        ?string $recipientName,
        TrustActionMail $mail,
        ?string $relatedType = null,
        ?int $relatedId = null,
    ): void {
        $status = 'sent';
        $error = null;

        try {
            Mail::to($recipientEmail, $recipientName)->send($mail);
        } catch (Throwable $e) {
            $status = 'failed';
            $error = $e->getMessage();
        }

        EmailLog::create([
            'action_name' => $actionName,
            'mailable_class' => TrustActionMail::class,
            'recipient_email' => $recipientEmail,
            'recipient_name' => $recipientName,
            'subject' => $mail->mailSubject,
            'status' => $status,
            'error_message' => $error,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
            'sent_at' => $status === 'sent' ? now() : null,
        ]);
    }
}
