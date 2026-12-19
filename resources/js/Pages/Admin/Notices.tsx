import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Bell, Mail, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { NoticeItem } from "@/types/trust";

interface AdminNoticesProps {
  notices: NoticeItem[];
}

export default function AdminNotices({ notices }: AdminNoticesProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    title: "",
    body: "",
    category: "General",
    audience: "all_members",
    is_pinned: false,
    is_public: false,
    send_email: true,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.post("/admin/notices", form, {
      onSuccess: () =>
        setForm({
          title: "",
          body: "",
          category: "General",
          audience: "all_members",
          is_pinned: false,
          is_public: false,
          send_email: true,
        }),
    });
  };

  return (
    <PortalLayout portal="admin" title="Notice System">
      <Head title={t("Notice System")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Issue Notice to Members")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Notice Title *")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="General">{t("General")}</option>
            <option value="Meeting">{t("Meeting")}</option>
            <option value="Event">{t("Event")}</option>
            <option value="Urgent">{t("Urgent")}</option>
          </select>
        </div>

        <textarea
          required
          rows={3}
          placeholder={t("Notice Details / Circular Body *")}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <div className="flex flex-wrap gap-5 text-xs text-maroon">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_pinned}
              onChange={(e) =>
                setForm({ ...form, is_pinned: e.target.checked })
              }
            />
            {t("Pin to top")}
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) =>
                setForm({ ...form, is_public: e.target.checked })
              }
            />
            {t("Also show on Public Website strip")}
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.send_email}
              onChange={(e) =>
                setForm({ ...form, send_email: e.target.checked })
              }
            />
            {t("Email all active members immediately")}
          </label>
        </div>

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Publish Notice")}
        </button>
      </form>

      <div className="space-y-3">
        {notices.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl border border-border bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-surface px-2.5 py-0.5 font-bold text-primary">
                  {t(n.category)}
                </span>
                {n.is_pinned && (
                  <span className="rounded-full bg-maroon px-2.5 py-0.5 font-semibold text-amber-200">
                    {t("Pinned")}
                  </span>
                )}
                {n.is_public && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                    {t("Public")}
                  </span>
                )}
              </div>
              <h3 className="font-serif text-lg font-bold text-maroon">
                {n.title}
              </h3>
              <p className="text-sm text-muted">{n.body}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => router.post(`/admin/notices/${n.id}/broadcast`)}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                {t("Email Members")}
              </button>
              <button
                type="button"
                onClick={() => router.delete(`/admin/notices/${n.id}`)}
                className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label={t("Delete notice")}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
