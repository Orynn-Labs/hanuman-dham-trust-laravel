import { useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { Bell, Download, Eye, FileBadge2, HeartHandshake, IdCard } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { PdfViewerModal } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { getNoticeCategoryBadgeClass } from "@/data/noticeStyles";
import { useTranslation } from "@/i18n/useTranslation";
import type { MemberProfileItem, NoticeItem, SharedPageProps } from "@/types/trust";

interface MemberDashboardProps {
  profile: MemberProfileItem | null;
  notices: NoticeItem[];
  stats: {
    letters_count: number;
    donations_count: number;
    donations_total: number;
  };
}

export default function MemberDashboard({
  profile,
  notices,
  stats,
}: MemberDashboardProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const [showIdPreview, setShowIdPreview] = useState(false);

  return (
    <PortalLayout portal="member" title="Member Dashboard">
      <Head title={t("Member Dashboard")} />

      <div className="rounded-3xl bg-maroon text-amber-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            {t(profile?.membership_tier || "Trust Member")}
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-white">
            {t("Jai Shri Ram")}, {user?.name}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-amber-100/80">
            {t("Membership ID:")}{" "}
            <strong className="font-mono text-amber-200">
              {profile?.membership_number || t("Pending")}
            </strong>{" "}
            • {t("Designation:")} {profile?.designation || t("Seva Member")}
          </p>
        </div>
        {profile?.id_card_status === "issued" && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <IconActionButton
              icon={Eye}
              label={t("Preview Ready-Made ID Card")}
              onClick={() => setShowIdPreview(true)}
              className="border border-amber-300/60 bg-white/10 text-amber-50 hover:bg-white/20"
            />
            <IconActionLink
              icon={Download}
              label={t("Download Ready-Made ID Card")}
              href="/member/id-card/pdf"
              tooltipAlign="right"
              className="bg-amber-500 text-stone-950 hover:bg-amber-400"
            />
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/member/id-card"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("ID Card Status")}
            </span>
            <IdCard className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-xl font-bold text-maroon capitalize">
            {t(profile?.id_card_status || "Pending")}
          </div>
          <p className="mt-1 text-xs text-muted">{t("View & print front/back card")}</p>
        </Link>

        <Link
          href="/member/appointment-letters"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("Appointment Letters")}
            </span>
            <FileBadge2 className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-maroon">
            {stats.letters_count}
          </div>
          <p className="mt-1 text-xs text-muted">{t("Official committee letters")}</p>
        </Link>

        <Link
          href="/member/donations"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("Verified Contributions")}
            </span>
            <HeartHandshake className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-primary">
            ₹{stats.donations_total.toLocaleString("en-IN")}
          </div>
          <p className="mt-1 text-xs text-muted">
            {t(":count Section 354(4) receipt(s)", { count: stats.donations_count })}
          </p>
        </Link>
      </div>

      {/* Recent Notices */}
      <div className="rounded-3xl border border-border bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="font-serif text-lg font-bold text-maroon">
              {t("Recent Notices")}
            </h3>
          </div>
          <Link
            href="/member/notices"
            className="text-xs font-semibold text-primary hover:underline"
          >
            {t("View all notices →")}
          </Link>
        </div>

        {notices.length === 0 ? (
          <p className="text-sm text-muted">{t("No notices published yet.")}</p>
        ) : (
          <div className="space-y-3">
            {notices.map((n) => (
              <Link
                key={n.id}
                href="/member/notices"
                className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-surface/40 px-4 py-3 hover:border-primary/40"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${getNoticeCategoryBadgeClass(n.category)}`}
                    >
                      {t(n.category)}
                    </span>
                    {!n.is_read && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                        {t("New")}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-semibold text-sm text-maroon">
                    {n.title}
                  </div>
                </div>
                <span className="text-xs text-muted shrink-0">
                  {n.published_at}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <PdfViewerModal
        document={
          showIdPreview && profile
            ? {
                title: `${t("Official Identity Card")} (${profile.membership_number})`,
                subtitle: `${user?.name || ""} • ${profile.designation}`,
                previewUrl: "/member/id-card/pdf?preview=1",
                downloadUrl: "/member/id-card/pdf",
              }
            : null
        }
        onClose={() => setShowIdPreview(false)}
      />
    </PortalLayout>
  );
}
