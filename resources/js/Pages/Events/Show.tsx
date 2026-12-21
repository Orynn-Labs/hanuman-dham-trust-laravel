import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { EventItem, SharedPageProps } from "@/types/trust";

interface EventShowProps {
  event: EventItem;
  registeredGuests: number;
}

export default function EventShow({ event, registeredGuests }: EventShowProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const user = props.auth?.user;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      guests_count: "1",
      notes: "",
    },
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      email: validators.compose(validators.required(), validators.email()),
      phone: validators.phone(),
      guests_count: validators.compose(validators.required(), validators.minNumber(1), validators.maxNumber(20)),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post(`/events/${event.id}/register`, vals, {
      preserveScroll: true,
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <AppLayout>
      <Head title={pick(event.title, event.title_hi)} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16 space-y-8">
        <Link href="/events" className="text-xs font-semibold text-primary hover:underline">
          {t("← Back to Events Calendar")}
        </Link>

        <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-sm">
          {event.banner_path && (
            <img src={event.banner_path} alt={event.title} className="w-full h-64 sm:h-80 object-cover" />
          )}
          <div className="p-6 sm:p-10 space-y-5">
            <span className="inline-block rounded-full bg-surface px-3 py-1 text-xs font-bold uppercase text-primary">
              {event.category}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
              {pick(event.title, event.title_hi)}
            </h1>
            <div className="flex flex-wrap gap-5 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" /> {event.event_date}
              </span>
              {(event.start_time || event.end_time) && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" />
                  {[event.start_time, event.end_time].filter(Boolean).join(" – ")}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" /> {pick(event.venue, event.venue_hi)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-primary" /> {registeredGuests} {t("registered")}
              </span>
            </div>
            <p className="text-base text-foreground leading-relaxed">{pick(event.summary, event.summary_hi)}</p>
            {(event.description || event.description_hi) && (
              <div className="text-sm text-muted leading-relaxed whitespace-pre-line">
                {pick(event.description, event.description_hi)}
              </div>
            )}
          </div>
        </div>

        {event.status === "upcoming" && (
          <BaseForm
            variant="highlight"
            title={t("RSVP / Register for This Event")}
            onSubmit={handleSubmit}
            isDirty={formCtrl.isDirty}
            isSubmitting={submitting}
            submitLabel={t("Confirm RSVP")}
            submittingLabel={t("Registering...")}
            validationBanner={formCtrl.validationBanner}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t("Full Name")} required error={formCtrl.error("name")}>
                <input type="text" value={formCtrl.values.name} onChange={(e) => formCtrl.setValue("name", e.target.value)} className={formCtrl.fieldClass("name")} />
              </FormField>
              <FormField label={t("Email Address")} required error={formCtrl.error("email")}>
                <input type="email" value={formCtrl.values.email} onChange={(e) => formCtrl.setValue("email", e.target.value)} className={formCtrl.fieldClass("email")} />
              </FormField>
              <FormField label={t("Phone / WhatsApp")} error={formCtrl.error("phone")}>
                <input type="tel" value={formCtrl.values.phone} onChange={(e) => formCtrl.setValue("phone", e.target.value)} className={formCtrl.fieldClass("phone")} />
              </FormField>
              <FormField label={t("Number of Attendees")} required error={formCtrl.error("guests_count")}>
                <input type="number" min={1} max={20} value={formCtrl.values.guests_count} onChange={(e) => formCtrl.setValue("guests_count", e.target.value)} className={formCtrl.fieldClass("guests_count")} />
              </FormField>
            </div>
            <FormField label={t("Notes (optional)")} error={formCtrl.error("notes")}>
              <textarea rows={2} value={formCtrl.values.notes} onChange={(e) => formCtrl.setValue("notes", e.target.value)} className={formCtrl.fieldClass("notes")} />
            </FormField>
          </BaseForm>
        )}
      </div>
    </AppLayout>
  );
}
