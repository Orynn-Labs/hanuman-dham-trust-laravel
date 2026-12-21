import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Activity, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem, SharedPageProps } from "@/types/trust";

interface AdminActivitiesProps {
  activities: ActivityItem[];
}

export default function AdminActivities({ activities }: AdminActivitiesProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      title: "",
      title_hi: "",
      category: "Seva Drive",
      summary: "",
      summary_hi: "",
      body: "",
      body_hi: "",
      activity_date: new Date().toISOString().slice(0, 10),
      location: "Madhinath, Bareilly",
      location_hi: "",
      beneficiaries_count: "",
      is_featured: true,
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(3)),
      category: validators.required(),
      activity_date: validators.required(),
      summary: validators.compose(validators.required(), validators.minLength(5)),
      beneficiaries_count: validators.minNumber(0),
    },
    fileRules: {
      image: validators.imageFile(4, false),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    Object.entries(vals).forEach(([k, v]) =>
      payload.append(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v))
    );
    if (files.image) payload.append("image", files.image);

    router.post("/admin/activities", payload, {
      forceFormData: true,
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Latest & Recent Activities">
      <Head title={t("Manage Activities")} />

      <BaseForm
        title={t("Publish Activity Update")}
        icon={Activity}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Publish Activity")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField className="sm:col-span-2" error={formCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Activity Headline *")}
              value={formCtrl.values.title}
              onChange={(e) => formCtrl.setValue("title", e.target.value)}
              onBlur={() => formCtrl.touch("title")}
              className={formCtrl.fieldClass("title")}
            />
          </FormField>
          <FormField error={formCtrl.error("category")}>
            <input
              type="text"
              placeholder={t("Category (e.g. Annadan Seva)")}
              value={formCtrl.values.category}
              onChange={(e) => formCtrl.setValue("category", e.target.value)}
              onBlur={() => formCtrl.touch("category")}
              className={formCtrl.fieldClass("category")}
            />
          </FormField>
          <FormField error={formCtrl.error("activity_date")}>
            <input
              type="date"
              value={formCtrl.values.activity_date}
              onChange={(e) =>
                formCtrl.setValue("activity_date", e.target.value)
              }
              onBlur={() => formCtrl.touch("activity_date")}
              className={formCtrl.fieldClass("activity_date")}
            />
          </FormField>
          <FormField error={formCtrl.error("location")}>
            <input
              type="text"
              placeholder={t("Location")}
              value={formCtrl.values.location}
              onChange={(e) => formCtrl.setValue("location", e.target.value)}
              className={formCtrl.fieldClass("location")}
            />
          </FormField>
          <FormField error={formCtrl.error("beneficiaries_count")}>
            <input
              type="number"
              min={0}
              placeholder={t("Beneficiaries Count")}
              value={formCtrl.values.beneficiaries_count}
              onChange={(e) =>
                formCtrl.setValue("beneficiaries_count", e.target.value)
              }
              onBlur={() => formCtrl.touch("beneficiaries_count")}
              className={formCtrl.fieldClass("beneficiaries_count")}
            />
          </FormField>
        </div>

        <FormField error={formCtrl.error("summary")}>
          <textarea
            rows={2}
            placeholder={t("Short Summary *")}
            value={formCtrl.values.summary}
            onChange={(e) => formCtrl.setValue("summary", e.target.value)}
            onBlur={() => formCtrl.touch("summary")}
            className={formCtrl.fieldClass("summary")}
          />
        </FormField>

        <FormField error={formCtrl.error("body")}>
          <textarea
            rows={3}
            placeholder={t("Full Report Details (Optional)")}
            value={formCtrl.values.body}
            onChange={(e) => formCtrl.setValue("body", e.target.value)}
            className={formCtrl.fieldClass("body")}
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
            <FormField label={t("Hindi Location")}>
              <input
                type="text"
                placeholder={t("Hindi Location")}
                value={formCtrl.values.location_hi}
                onChange={(e) => formCtrl.setValue("location_hi", e.target.value)}
                className={formCtrl.fieldClass("location_hi")}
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
          <FormField label={t("Hindi Body")}>
            <textarea
              rows={3}
              placeholder={t("Hindi Body")}
              value={formCtrl.values.body_hi}
              onChange={(e) => formCtrl.setValue("body_hi", e.target.value)}
              className={formCtrl.fieldClass("body_hi")}
            />
          </FormField>
        </HindiFieldsSection>

        <div className="flex flex-wrap items-center gap-4">
          <FormField error={formCtrl.error("image")}>
            <input
              key={formCtrl.resetKey}
              type="file"
              accept="image/*"
              onChange={(e) =>
                formCtrl.setFile("image", e.target.files?.[0] ?? null)
              }
              className="text-xs"
            />
          </FormField>
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={formCtrl.values.is_featured}
              onChange={(e) =>
                formCtrl.setValue("is_featured", e.target.checked)
              }
            />
            {t("Feature as Latest Activity Spotlight")}
          </label>
        </div>
      </BaseForm>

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
