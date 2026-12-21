import { Head, router } from "@inertiajs/react";
import { Bell, Check, Pin } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { getNoticeCategoryBadgeClass } from "@/data/noticeStyles";
import { useTranslation } from "@/i18n/useTranslation";
import type { NoticeItem } from "@/types/trust";

interface MemberNoticesProps {
  notices: NoticeItem[];
}

export default function MemberNotices({ notices }: MemberNoticesProps) {
  const { t, pick } = useTranslation();
  const markRead = (id: number) => {
    router.post(`/member/notices/${id}/read`, {}, { preserveScroll: true });
  };

  return (
    <PortalLayout portal="member" title="Member Notice Board">
      <Head title={t("Notices")} />

      {notices.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-10 text-center space-y-2">
          <Bell className="h-10 w-10 text-primary/60 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("No Active Notices")}
          </h2>
          <p className="text-sm text-muted">
            {t("Official Trust circulars and meeting announcements will appear here.")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className={`rounded-2xl border p-6 shadow-xs ${
                notice.is_read
                  ? "border-border bg-white"
                  : "border-primary/50 bg-amber-50/40"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${getNoticeCategoryBadgeClass(notice.category)}`}
                  >
                    {t(notice.category)}
                  </span>
                  {notice.is_pinned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                      <Pin className="h-3 w-3" />
                      {t("Pinned")}
                    </span>
                  )}
                  {!notice.is_read && (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {t("Unread")}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted">{notice.published_at}</span>
              </div>

              <h2 className="mt-3 font-serif text-xl font-bold text-maroon">
                {pick(notice.title, notice.title_hi)}
              </h2>
              <p className="mt-2 text-sm text-foreground/85 leading-relaxed whitespace-pre-line">
                {pick(notice.body, notice.body_hi)}
              </p>

              {!notice.is_read && (
                <div className="mt-4 pt-3 border-t border-border/70">
                  <button
                    type="button"
                    onClick={() => markRead(notice.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5 text-primary" />
                    {t("Mark as Read")}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
