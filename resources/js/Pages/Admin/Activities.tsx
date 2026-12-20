import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Activity, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem } from "@/types/trust";

interface AdminActivitiesProps {
  activities: ActivityItem[];
}

export default function AdminActivities({ activities }: AdminActivitiesProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [form, setForm] = useState({
    title: "",
    category: "Seva Drive",
    summary: "",
    body: "",
    activity_date: new Date().toISOString().slice(0, 10),
    location: "Madhinath, Bareilly",
    beneficiaries_count: "",
    is_featured: true,
  });
  const [image, setImage] = useState<File | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) =>
      payload.append(k, typeof v === "boolean" ? (v ? "1" : "0") : v)
    );
    if (image) payload.append("image", image);

    router.post("/admin/activities", payload, {
      forceFormData: true,
      onSuccess: () => {
        setForm((f) => ({ ...f, title: "", summary: "", body: "" }));
        setImage(null);
      },
    });
  };

  return (
    <PortalLayout portal="admin" title="Latest & Recent Activities">
      <Head title={t("Manage Activities")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Publish Activity Update")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Activity Headline *")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("Category (e.g. Annadan Seva)")}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="date"
            required
            value={form.activity_date}
            onChange={(e) =>
              setForm({ ...form, activity_date: e.target.value })
            }
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("Location")}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="number"
            placeholder={t("Beneficiaries Count")}
            value={form.beneficiaries_count}
            onChange={(e) =>
              setForm({ ...form, beneficiaries_count: e.target.value })
            }
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>

        <textarea
          required
          rows={2}
          placeholder={t("Short Summary *")}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <textarea
          rows={3}
          placeholder={t("Full Report Details (Optional)")}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <div className="flex flex-wrap items-center gap-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            className="text-xs"
          />
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm({ ...form, is_featured: e.target.checked })
              }
            />
            {t("Feature as Latest Activity Spotlight")}
          </label>
        </div>

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Publish Activity")}
        </button>
      </form>

      <div className="space-y-3">
        {activities.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl border border-border bg-white p-5 flex items-center justify-between gap-4"
          >
            <div>
              <div className="text-xs font-bold text-primary">
                {a.category} • {new Date(a.activity_date).toLocaleDateString(dateLocale)}
                {a.is_featured ? ` • ${t("Spotlight")}` : ""}
              </div>
              <h3 className="font-serif text-lg font-bold text-maroon">
                {a.title}
              </h3>
              <p className="text-xs text-muted">{a.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => router.delete(`/admin/activities/${a.id}`)}
              className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
