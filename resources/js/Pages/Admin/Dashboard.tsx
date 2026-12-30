import { Head, Link } from "@inertiajs/react";
import {
  AlertTriangle,
  Award,
  Bell,
  Calendar,
  FileBadge2,
  HeartHandshake,
  IdCard,
  Mail,
  MessageSquare,
  MessageSquareWarning,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem, AuditLogItem, DonationRecord } from "@/types/trust";

interface AdminDashboardProps {
  stats: {
    total_members?: number;
    active_members: number;
    pending_applications: number;
    pending_renewals?: number;
    expiring_members?: number;
    issued_id_cards: number;
    appointment_letters: number;
    certificates_count?: number;
    pledged_donations: number;
    verified_donations_total: number;
    today_donations_total?: number;
    month_donations_total?: number;
    cash_donations_total: number;
    total_expenses?: number;
    total_outgoing?: number;
    today_expenses_total?: number;
    month_expenses_total?: number;
    pending_expenses?: number;
    remaining_balance?: number;
    remaining_cash?: number;
    remaining_bank?: number;
    upcoming_events: number;
    published_notices: number;
    open_grievances?: number;
    inquiries_count: number;
    emails_sent: number;
    emails_failed?: number;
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
  recentAuditLogs?: AuditLogItem[];
}

export default function AdminDashboard({
  stats,
  recentApplications,
  recentDonations,
  recentActivities,
  recentEmailLogs,
  recentAuditLogs = [],
}: AdminDashboardProps) {
  const { t } = useTranslation();

  const cards = [
    { label: "Total / Active Members", value: `${stats.total_members ?? stats.active_members} / ${stats.active_members}`, href: "/admin/members", icon: Users },
    { label: "Pending Applications", value: stats.pending_applications, href: "/admin/membership-applications", icon: UserCheck },
    { label: "Pending Renewals", value: stats.pending_renewals ?? 0, href: "/admin/renewals", icon: RefreshCw },
    { label: "Issued Ready-Made ID Cards", value: stats.issued_id_cards, href: "/admin/members", icon: IdCard },
    { label: "Verified Donations", value: `₹${stats.verified_donations_total.toLocaleString("en-IN")}`, href: "/admin/donations", icon: HeartHandshake },
    { label: "Total Outgoing / Expenses", value: `₹${(stats.total_outgoing ?? stats.total_expenses ?? 0).toLocaleString("en-IN")}`, href: "/admin/expenses", icon: TrendingDown },
    { label: "Remaining Balance", value: `₹${(stats.remaining_balance ?? 0).toLocaleString("en-IN")}`, href: "/admin/cash-flow", icon: Wallet },
    { label: "Cash / Bank Balance", value: `₹${(stats.remaining_cash ?? 0).toLocaleString("en-IN")} / ₹${(stats.remaining_bank ?? 0).toLocaleString("en-IN")}`, href: "/admin/cash-flow", icon: Wallet },
    { label: "Today's Donations", value: `₹${(stats.today_donations_total ?? 0).toLocaleString("en-IN")}`, href: "/admin/reports", icon: HeartHandshake },
    { label: "This Month Donations", value: `₹${(stats.month_donations_total ?? 0).toLocaleString("en-IN")}`, href: "/admin/reports", icon: HeartHandshake },
    { label: "This Month Expenses", value: `₹${(stats.month_expenses_total ?? 0).toLocaleString("en-IN")}`, href: "/admin/expenses", icon: TrendingDown },
    { label: "Pending Pledges", value: stats.pledged_donations, href: "/admin/donations", icon: AlertTriangle },
    { label: "Appointment Letters", value: stats.appointment_letters, href: "/admin/appointment-letters", icon: FileBadge2 },
    { label: "Certificates Issued", value: stats.certificates_count ?? 0, href: "/admin/certificates", icon: Award },
    { label: "Upcoming Events", value: stats.upcoming_events, href: "/admin/events", icon: Calendar },
    { label: "Published Notices", value: stats.published_notices, href: "/admin/notices", icon: Bell },
    { label: "Open Grievances", value: stats.open_grievances ?? 0, href: "/admin/grievances", icon: MessageSquareWarning },
    { label: "Contact Inquiries", value: stats.inquiries_count, href: "/admin/inquiries", icon: MessageSquare },
    { label: "Emails Sent / Failed", value: `${stats.emails_sent} / ${stats.emails_failed ?? 0}`, href: "/admin/email-logs", icon: Mail },
    { label: "Cash Donations", value: `₹${stats.cash_donations_total.toLocaleString("en-IN")}`, href: "/admin/donations", icon: HeartHandshake },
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
            <Link href="/admin/membership-applications" className="text-xs font-semibold text-primary hover:underline">
              {t("Manage →")}
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentApplications.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">{t("No recent applications.")}</p>
            ) : (
              recentApplications.map((app) => (
                <div key={app.id} className="flex items-center justify-between rounded-xl bg-surface/50 px-4 py-2.5 text-sm">
                  <div>
                    <div className="font-semibold text-maroon">{app.name}</div>
                    <div className="text-xs text-muted">{t(app.membership_tier)} • {app.email}</div>
                  </div>
                  <span className="rounded-full bg-white border border-border px-2.5 py-0.5 text-xs font-semibold capitalize">
                    {t(app.status)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">
              {t("Recent Donations & Receipts")}
            </h2>
            <Link href="/admin/donations" className="text-xs font-semibold text-primary hover:underline">
              {t("Manage / Record Cash →")}
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentDonations.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">{t("No recent donations.")}</p>
            ) : (
              recentDonations.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-xl bg-surface/50 px-4 py-2.5 text-sm">
                  <div>
                    <div className="font-semibold text-maroon">{d.donor_name}</div>
                    <div className="text-xs text-muted">
                      {d.payment_mode.replace("_", " ").toUpperCase()} • {d.receipt_number || t(d.status)}
                    </div>
                  </div>
                  <span className="font-serif font-bold text-primary">
                    ₹{d.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">{t("Recent Email Activity")}</h2>
            <Link href="/admin/email-logs" className="text-xs font-semibold text-primary hover:underline">
              {t("View all email logs →")}
            </Link>
          </div>
          <div className="space-y-2">
            {recentEmailLogs.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">{t("No email logs recorded yet.")}</p>
            ) : (
              recentEmailLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 px-4 py-2 text-xs">
                  <div>
                    <span className="font-bold text-maroon">{log.action_name}</span> → {log.recipient_email}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold uppercase ${
                      log.status === "sent"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              {t("Recent Audit Trail")}
            </h2>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-primary hover:underline">
              {t("Full Audit Log →")}
            </Link>
          </div>
          <div className="space-y-2">
            {recentAuditLogs.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">{t("No audit actions recorded yet.")}</p>
            ) : (
              recentAuditLogs.map((entry) => (
                <div key={entry.id} className="rounded-xl border border-border/70 px-4 py-2 text-xs space-y-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-mono font-bold text-maroon">{entry.action}</span>
                    <span className="text-muted">{entry.user?.name || t("System")}</span>
                  </div>
                  <p className="text-muted truncate">{entry.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {recentActivities.length > 0 && (
        <div className="rounded-3xl border border-border bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">{t("Recent Seva Activities")}</h2>
            <Link href="/admin/activities" className="text-xs font-semibold text-primary hover:underline">
              {t("Manage Activities →")}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentActivities.map((act) => (
              <div key={act.id} className="rounded-xl bg-surface/50 p-3.5 text-xs space-y-1">
                <div className="font-semibold text-maroon line-clamp-1">{act.title}</div>
                <div className="text-muted">{act.category} • {act.activity_date}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
