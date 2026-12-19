import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Calendar, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { EventItem } from "@/types/trust";

interface AdminEventsProps {
  events: EventItem[];
}

export default function AdminEvents({ events }: AdminEventsProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [form, setForm] = useState({
    title: "",
    category: "Festival",
    summary: "",
    event_date: new Date().toISOString().slice(0, 10),
    start_time: "05:00 PM",
    end_time: "08:30 PM",
    venue: "Shri Rameshwar Hanuman Dham Mandir, 181 Madhinath, Bareilly",
    status: "upcoming",
  });
  const [banner, setBanner] = useState<File | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => payload.append(k, v));
    if (banner) payload.append("banner", banner);

    router.post("/admin/events", payload, {
      forceFormData: true,
      onSuccess: () => {
        setForm((f) => ({ ...f, title: "", summary: "" }));
        setBanner(null);
      },
    });
  };

  return (
    <PortalLayout portal="admin" title="Upcoming Events">
      <Head title={t("Manage Events")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Add Mandir or Seva Event")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Event Title *")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("Category (e.g. Mahotsav)")}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="date"
            required
            value={form.event_date}
            onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("Start Time")}
            value={form.start_time}
            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("End Time")}
            value={form.end_time}
            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Venue *")}
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setBanner(e.target.files?.[0] ?? null)}
            className="rounded-xl border border-border px-3 py-2 text-xs"
          />
        </div>

        <textarea
          required
          rows={2}
          placeholder={t("Event Summary *")}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Save Event")}
        </button>
      </form>

      <div className="space-y-3">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-2xl border border-border bg-white p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="text-xs font-bold text-primary">
                {new Date(ev.event_date).toLocaleDateString(dateLocale)} • {ev.category}
              </div>
              <h3 className="font-serif text-lg font-bold text-maroon">
                {ev.title}
              </h3>
              <p className="text-xs text-muted">{ev.venue}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={ev.status}
                onChange={(e) =>
                  router.patch(`/admin/events/${ev.id}/status`, {
                    status: e.target.value,
                  })
                }
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold"
              >
                <option value="upcoming">{t("Upcoming")}</option>
                <option value="completed">{t("Completed")}</option>
                <option value="cancelled">{t("Cancelled")}</option>
              </select>
              <button
                type="button"
                onClick={() => router.delete(`/admin/events/${ev.id}`)}
                className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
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
