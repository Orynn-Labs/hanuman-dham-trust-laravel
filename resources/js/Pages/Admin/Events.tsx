import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Calendar, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { EventItem, SharedPageProps } from "@/types/trust";

interface AdminEventsProps {
  events: EventItem[];
}

export default function AdminEvents({ events }: AdminEventsProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      title: "",
      title_hi: "",
      category: "Festival",
      summary: "",
      summary_hi: "",
      event_date: new Date().toISOString().slice(0, 10),
      start_time: "05:00 PM",
      end_time: "08:30 PM",
      venue: "Shri Rameshwar Hanuman Dham Mandir, 181 Madhinath, Bareilly",
      venue_hi: "",
      status: "upcoming",
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(3)),
      category: validators.required(),
      event_date: validators.required(),
      venue: validators.required(),
      summary: validators.compose(validators.required(), validators.minLength(5)),
    },
    fileRules: {
      banner: validators.imageFile(4, false),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    Object.entries(vals).forEach(([k, v]) => payload.append(k, String(v)));
    if (files.banner) payload.append("banner", files.banner);

    router.post("/admin/events", payload, {
      forceFormData: true,
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Upcoming Events">
      <Head title={t("Manage Events")} />

      <BaseForm
        title={t("Add Mandir or Seva Event")}
        icon={Calendar}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Save Event")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField className="sm:col-span-2" error={formCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Event Title *")}
              value={formCtrl.values.title}
              onChange={(e) => formCtrl.setValue("title", e.target.value)}
              onBlur={() => formCtrl.touch("title")}
              className={formCtrl.fieldClass("title")}
            />
          </FormField>
          <FormField error={formCtrl.error("category")}>
            <input
              type="text"
              placeholder={t("Category (e.g. Mahotsav)")}
              value={formCtrl.values.category}
              onChange={(e) => formCtrl.setValue("category", e.target.value)}
              onBlur={() => formCtrl.touch("category")}
              className={formCtrl.fieldClass("category")}
            />
          </FormField>
          <FormField error={formCtrl.error("event_date")}>
            <input
              type="date"
              value={formCtrl.values.event_date}
              onChange={(e) => formCtrl.setValue("event_date", e.target.value)}
              onBlur={() => formCtrl.touch("event_date")}
              className={formCtrl.fieldClass("event_date")}
            />
          </FormField>
          <FormField error={formCtrl.error("start_time")}>
            <input
              type="text"
              placeholder={t("Start Time")}
              value={formCtrl.values.start_time}
              onChange={(e) => formCtrl.setValue("start_time", e.target.value)}
              className={formCtrl.fieldClass("start_time")}
            />
          </FormField>
          <FormField error={formCtrl.error("end_time")}>
            <input
              type="text"
              placeholder={t("End Time")}
              value={formCtrl.values.end_time}
              onChange={(e) => formCtrl.setValue("end_time", e.target.value)}
              className={formCtrl.fieldClass("end_time")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField className="sm:col-span-2" error={formCtrl.error("venue")}>
            <input
              type="text"
              placeholder={t("Venue *")}
              value={formCtrl.values.venue}
              onChange={(e) => formCtrl.setValue("venue", e.target.value)}
              onBlur={() => formCtrl.touch("venue")}
              className={formCtrl.fieldClass("venue")}
            />
          </FormField>
          <FormField error={formCtrl.error("banner")}>
            <input
              key={formCtrl.resetKey}
              type="file"
              accept="image/*"
              onChange={(e) =>
                formCtrl.setFile("banner", e.target.files?.[0] ?? null)
              }
              className={formCtrl.fieldClass(
                "banner",
                "w-full rounded-xl border bg-white px-3 py-2 text-xs text-foreground focus:outline-none"
              )}
            />
          </FormField>
        </div>

        <FormField error={formCtrl.error("summary")}>
          <textarea
            rows={2}
            placeholder={t("Event Summary *")}
            value={formCtrl.values.summary}
            onChange={(e) => formCtrl.setValue("summary", e.target.value)}
            onBlur={() => formCtrl.touch("summary")}
            className={formCtrl.fieldClass("summary")}
          />
        </FormField>

        <HindiFieldsSection>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label={t("Hindi Title")}>
              <input
                type="text"
                placeholder={t("Hindi Title")}
                value={formCtrl.values.title_hi}
                onChange={(e) => formCtrl.setValue("title_hi", e.target.value)}
                className={formCtrl.fieldClass("title_hi")}
              />
            </FormField>
            <FormField label={t("Hindi Venue")}>
              <input
                type="text"
                placeholder={t("Hindi Venue")}
                value={formCtrl.values.venue_hi}
                onChange={(e) => formCtrl.setValue("venue_hi", e.target.value)}
                className={formCtrl.fieldClass("venue_hi")}
              />
            </FormField>
          </div>
          <FormField label={t("Hindi Summary")}>
            <textarea
              rows={2}
              placeholder={t("Hindi Summary")}
              value={formCtrl.values.summary_hi}
              onChange={(e) => formCtrl.setValue("summary_hi", e.target.value)}
              className={formCtrl.fieldClass("summary_hi")}
            />
          </FormField>
        </HindiFieldsSection>
      </BaseForm>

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
