import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { MessageSquareWarning, Search, ShieldCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

const GRIEVANCE_CATEGORIES = [
  "Mandir Premises & Facilities",
  "Donation & Receipt Issue",
  "Membership / ID Card Issue",
  "Volunteer Conduct",
  "Seva Program Suggestion",
  "General Grievance",
];

export default function GrievancesCreate() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      complainant_name: "",
      email: "",
      phone: "",
      city: "",
      category: "General Grievance",
      subject: "",
      description: "",
    },
    rules: {
      complainant_name: validators.compose(
        validators.required(),
        validators.minLength(2)
      ),
      email: validators.compose(validators.required(), validators.email()),
      phone: validators.phone(),
      category: validators.required(),
      subject: validators.compose(
        validators.required(),
        validators.minLength(4)
      ),
      description: validators.compose(
        validators.required(),
        validators.minLength(10)
      ),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/complain", vals, {
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <AppLayout>
      <Head title={t("File a Complaint / Grievance")} />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t("Devotee & Public Helpdesk")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
              {t("File a Complaint / Grievance")}
            </h1>
            <p className="mt-3 text-base text-muted leading-relaxed">
              {t("Submit concerns regarding Mandir facilities, seva coordination, donation receipts, or membership matters. Every grievance generates a unique Ticket ID for status tracking.")}
            </p>
          </div>
          <Link
            href="/complain-status"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-primary" />
            {t("Track Complaint Status")}
          </Link>
        </div>

        <BaseForm
          title={t("Grievance Submission Form")}
          icon={MessageSquareWarning}
          onSubmit={handleSubmit}
          isDirty={formCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={t("Submit Complaint & Generate Ticket")}
          validationBanner={formCtrl.validationBanner}
          footerLeft={
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-primary" />
              {t("Your phone and email remain private and are never shown publicly.")}
            </span>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label={t("Full Name *")}
              error={formCtrl.error("complainant_name")}
            >
              <input
                type="text"
                placeholder={t("Your Full Name *")}
                value={formCtrl.values.complainant_name}
                onChange={(e) =>
                  formCtrl.setValue("complainant_name", e.target.value)
                }
                onBlur={() => formCtrl.touch("complainant_name")}
                className={formCtrl.fieldClass("complainant_name")}
              />
            </FormField>

            <FormField
              label={t("Email Address *")}
              error={formCtrl.error("email")}
            >
              <input
                type="email"
                placeholder={t("Email for ticket confirmation *")}
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                onBlur={() => formCtrl.touch("email")}
                className={formCtrl.fieldClass("email")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              label={t("Phone Number")}
              error={formCtrl.error("phone")}
            >
              <input
                type="tel"
                placeholder={t("Phone (Optional)")}
                value={formCtrl.values.phone}
                onChange={(e) => formCtrl.setValue("phone", e.target.value)}
                onBlur={() => formCtrl.touch("phone")}
                className={formCtrl.fieldClass("phone")}
              />
            </FormField>

            <FormField label={t("City")} error={formCtrl.error("city")}>
              <input
                type="text"
                placeholder={t("City (Optional)")}
                value={formCtrl.values.city}
                onChange={(e) => formCtrl.setValue("city", e.target.value)}
                className={formCtrl.fieldClass("city")}
              />
            </FormField>

            <FormField label={t("Category *")} error={formCtrl.error("category")}>
              <select
                value={formCtrl.values.category}
                onChange={(e) => formCtrl.setValue("category", e.target.value)}
                className={formCtrl.fieldClass("category")}
              >
                {GRIEVANCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t(cat)}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label={t("Subject *")} error={formCtrl.error("subject")}>
            <input
              type="text"
              placeholder={t("Brief subject of the complaint *")}
              value={formCtrl.values.subject}
              onChange={(e) => formCtrl.setValue("subject", e.target.value)}
              onBlur={() => formCtrl.touch("subject")}
              className={formCtrl.fieldClass("subject")}
            />
          </FormField>

          <FormField
            label={t("Detailed Description *")}
            error={formCtrl.error("description")}
          >
            <textarea
              rows={4}
              placeholder={t("Describe the issue clearly including dates or reference details *")}
              value={formCtrl.values.description}
              onChange={(e) => formCtrl.setValue("description", e.target.value)}
              onBlur={() => formCtrl.touch("description")}
              className={formCtrl.fieldClass("description")}
            />
          </FormField>
        </BaseForm>
      </div>
    </AppLayout>
  );
}
