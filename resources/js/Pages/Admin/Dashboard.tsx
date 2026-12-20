import { Head, Link } from "@inertiajs/react";
import {
  Bell,
  FileBadge2,
  HeartHandshake,
  IdCard,
  Mail,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem, DonationRecord } from "@/types/trust";

interface AdminDashboardProps {
  stats: {
    pending_applications: number;
    active_members: number;
    issued_id_cards: number;
    appointment_letters: number;
    pledged_donations: number;
    verified_donations_total: number;
    cash_donations_total: number;
    upcoming_events: number;
    published_notices: number;
    inquiries_count: number;
    emails_sent: number;
  };
  recentApplications: Array<{
    id: number;
    name: string;
    email: string;
    membership_tier: string;
    status: string;
  }>;
  recentDonations: DonationRecord[];
  recentActivities: ActivityItem[];
  recentEmailLogs: Array<{
    id: number;
    action_name: string;
    recipient_email: string;
    subject: string;
    status: string;
  }>;
}

export default function AdminDashboard({
  stats,
  recentApplications,
  recentDonations,
  recentEmailLogs,
}: AdminDashboardProps) {
  const { t } = useTranslation();
  const cards = [
    {
      label: "Pending Applications",
      value: stats.pending_applications,
      href: "/admin/membership-applications",
      icon: UserCheck,
    },
    {
      label: "Issued Ready-Made ID Cards",
      value: stats.issued_id_cards,
      href: "/admin/members",
      icon: IdCard,
    },
    {
      label: "Appointment Letters",
      value: stats.appointment_letters,
      href: "/admin/appointment-letters",
      icon: FileBadge2,
    },
    {
      label: "Verified Donations",
      value: `₹${stats.verified_donations_total.toLocaleString("en-IN")}`,
      href: "/admin/donations",
      icon: HeartHandshake,
    },
    {
      label: "Cash Donations",
      value: `₹${stats.cash_donations_total.toLocaleString("en-IN")}`,
      href: "/admin/donations",
      icon: HeartHandshake,
    },
    {
      label: "Published Notices",
      value: stats.published_notices,
      href: "/admin/notices",
      icon: Bell,
    },
    {
      label: "Contact Inquiries",
      value: stats.inquiries_count,
      href: "/admin/inquiries",
      icon: MessageSquare,
    },
    {
      label: "Automated Emails Sent",
      value: stats.emails_sent,
      href: "/admin/email-logs",
      icon: Mail,
    },
  ];

  return (
    <PortalLayout portal="admin" title="Trust Admin Dashboard">
      <Head title={t("Admin Dashboard")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="rounded-2xl border border-border bg-white p-5 hover:border-primary/50 transition-colors shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">{t(c.label)}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-2 font-serif text-2xl font-bold text-maroon">
                {c.value}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">
              {t("Recent Membership Applications")}
            </h2>
            <Link
              href="/admin/membership-applications"
              className="text-xs font-semibold text-primary hover:underline"
            >
              {t("Manage →")}
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between rounded-xl bg-surface/50 px-4 py-2.5 text-sm"
              >
                <div>
                  <div className="font-semibold text-maroon">{app.name}</div>
                  <div className="text-xs text-muted">
                    {t(app.membership_tier)} • {app.email}
                  </div>
                </div>
                <span className="rounded-full bg-white border border-border px-2.5 py-0.5 text-xs font-semibold capitalize">
                  {t(app.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">
              {t("Recent Donations & Receipts")}
            </h2>
            <Link
              href="/admin/donations"
              className="text-xs font-semibold text-primary hover:underline"
            >
              {t("Manage / Record Cash →")}
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentDonations.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl bg-surface/50 px-4 py-2.5 text-sm"
              >
                <div>
                  <div className="font-semibold text-maroon">{d.donor_name}</div>
                  <div className="text-xs text-muted">
                    {d.payment_mode.replace("_", " ").toUpperCase()} •{" "}
                    {d.receipt_number || t("Pledged")}
                  </div>
                </div>
                <span className="font-serif font-bold text-primary">
                  ₹{d.amount.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-white p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Recent Email Action Activity")}
          </h2>
          <Link
            href="/admin/email-logs"
            className="text-xs font-semibold text-primary hover:underline"
          >
            {t("View all email logs →")}
          </Link>
        </div>
        <div className="space-y-2">
          {recentEmailLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 px-4 py-2 text-xs"
            >
              <div>
                <span className="font-bold text-maroon">{log.action_name}</span>{" "}
                → {log.recipient_email}
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800 uppercase">
                {log.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
