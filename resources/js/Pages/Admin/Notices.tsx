import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Bell, Mail, Pencil, Pin, PinOff, Save, Trash2, X } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { IconActionButton } from "@/Components/IconActionButton";
import { getNoticeCategoryBadgeClass } from "@/data/noticeStyles";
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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    body: "",
    category: "General",
    audience: "all_members",
    is_pinned: false,
    is_public: false,
  });

  const startEdit = (n: NoticeItem) => {
    setEditingId(n.id);
    setEditForm({
      title: n.title,
      body: n.body,
      category: n.category || "General",
      audience: n.audience || "all_members",
      is_pinned: Boolean(n.is_pinned),
      is_public: Boolean(n.is_public),
    });
  };

  const handleUpdate = (e: FormEvent, id: number) => {
    e.preventDefault();
    router.put(`/admin/notices/${id}`, editForm, {
      preserveScroll: true,
      onSuccess: () => setEditingId(null),
    });
  };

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
            className="rounded-2xl border border-border bg-white p-5 space-y-4"
          >
            {editingId === n.id ? (
              <form
                onSubmit={(e) => handleUpdate(e, n.id)}
                className="space-y-4"
              >
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="font-serif text-base font-bold text-maroon">
                    {t("Edit Notice")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-maroon cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t("Cancel")}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder={t("Notice Title *")}
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                    className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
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
                  value={editForm.body}
                  onChange={(e) =>
                    setEditForm({ ...editForm, body: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-5 text-xs text-maroon">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.is_pinned}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            is_pinned: e.target.checked,
                          })
                        }
                      />
                      {t("Pin to top")}
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.is_public}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            is_public: e.target.checked,
                          })
                        }
                      />
                      {t("Also show on Public Website strip")}
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {t("Save Changes")}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${getNoticeCategoryBadgeClass(n.category)}`}
                    >
                      {t(n.category)}
                    </span>
                    {n.is_pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-2.5 py-0.5 font-semibold text-amber-200">
                        <Pin className="h-3 w-3" />
                        {t("Pinned")}
                      </span>
                    )}
                    {n.is_public && (
                      <span className="rounded-full bg-teal-100 border border-teal-200 px-2.5 py-0.5 font-semibold text-teal-800">
                        {t("Public")}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-maroon">
                    {n.title}
                  </h3>
                  <p className="text-sm text-muted whitespace-pre-line">
                    {n.body}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <IconActionButton
                    icon={n.is_pinned ? PinOff : Pin}
                    label={n.is_pinned ? t("Unpin") : t("Pin")}
                    onClick={() =>
                      router.patch(
                        `/admin/notices/${n.id}/toggle-pin`,
                        {},
                        { preserveScroll: true }
                      )
                    }
                    className={
                      n.is_pinned
                        ? "border border-amber-300 bg-amber-50 text-maroon hover:bg-amber-100"
                        : "border border-border bg-white text-maroon hover:bg-surface"
                    }
                  />
                  <IconActionButton
                    icon={Pencil}
                    label={t("Edit")}
                    onClick={() => startEdit(n)}
                    className="border border-border bg-white text-maroon hover:bg-surface"
                  />
                  <IconActionButton
                    icon={Mail}
                    label={t("Email Members")}
                    onClick={() => router.post(`/admin/notices/${n.id}/broadcast`)}
                  />
                  <IconActionButton
                    icon={Trash2}
                    label={t("Delete notice")}
                    onClick={() => router.delete(`/admin/notices/${n.id}`)}
                    tooltipAlign="right"
                    className="border border-red-200 text-red-600 hover:bg-red-50"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
