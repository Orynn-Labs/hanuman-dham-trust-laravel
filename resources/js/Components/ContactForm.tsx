import { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { CheckCircle2, Send } from "lucide-react";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { TRUST_INFO } from "@/data/trust";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

const INTEREST_OPTIONS = [
  "Volunteer for Seva / Bhandara",
  "Sponsor a Pooja / Annadan",
  "Donation Receipt Inquiry (u/s 354)",
  "File a Complaint / Grievance",
  "General Mandir Inquiry",
];

interface ContactFormProps {
  initialInterest?: string;
}

export function ContactForm({ initialInterest }: ContactFormProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const [submittedVisible, setSubmittedVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const serverErrors = (props.errors ?? {}) as Record<string, string>;

  const defaultInterest =
    initialInterest && INTEREST_OPTIONS.includes(initialInterest)
      ? initialInterest
      : "Volunteer for Seva / Bhandara";

  const formCtrl = useValidatedForm({
    initialValues: {
      name: "",
      phone: "",
      email: "",
      interest: defaultInterest,
      message: "",
    },
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      email: validators.compose(validators.required(), validators.email()),
      phone: validators.phone(),
      message: validators.compose(
        validators.required(),
        validators.minLength(10)
      ),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/contact", vals, {
      preserveScroll: true,
      onSuccess: () => {
        formCtrl.reset();
        setSubmittedVisible(true);
      },
      onFinish: () => setSubmitting(false),
    });
  });

  if (submittedVisible && props.flash?.success) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-amber-300 bg-surface p-8 text-center space-y-3"
      >
        <CheckCircle2
          className="h-10 w-10 text-primary mx-auto"
          aria-hidden="true"
        />
        <h3 className="font-serif text-2xl font-bold text-maroon">
          {t("Thank You for Reaching Out")}
        </h3>
        <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
          {props.flash.success} {t("For urgent Mandir coordination, you can also email")}{" "}
          <a
            href={`mailto:${TRUST_INFO.contact.email}`}
            className="font-semibold text-primary underline"
          >
            {TRUST_INFO.contact.email}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => setSubmittedVisible(false)}
          className="mt-2 inline-flex rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
        >
          {t("Send another message")}
        </button>
      </div>
    );
  }

  return (
    <BaseForm
      variant="plain"
      className="flex-1 flex flex-col justify-between gap-5"
      onSubmit={handleSubmit}
      isDirty={formCtrl.isDirty}
      isSubmitting={submitting}
      submitLabel={t("Submit Inquiry")}
      submittingLabel={t("Sending...")}
      submitIcon={Send}
      submitClassName="px-7 py-3.5 text-sm font-bold"
      validationBanner={formCtrl.validationBanner}
    >
      <div className="flex-1 flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label={t("Full Name *")}
            htmlFor="contact-name"
            error={formCtrl.error("name")}
          >
            <input
              id="contact-name"
              type="text"
              value={formCtrl.values.name}
              onChange={(e) => formCtrl.setValue("name", e.target.value)}
              onBlur={() => formCtrl.touch("name")}
              placeholder={t("Your name")}
              className={formCtrl.fieldClass(
                "name",
                "w-full rounded-xl border bg-white px-4 py-3 text-sm text-foreground focus:outline-none"
              )}
            />
          </FormField>
          <FormField
            label={t("Phone / WhatsApp")}
            htmlFor="contact-phone"
            error={formCtrl.error("phone")}
          >
            <input
              id="contact-phone"
              type="tel"
              value={formCtrl.values.phone}
              onChange={(e) => formCtrl.setValue("phone", e.target.value)}
              onBlur={() => formCtrl.touch("phone")}
              placeholder="+91 98XXX XXXXX"
              className={formCtrl.fieldClass(
                "phone",
                "w-full rounded-xl border bg-white px-4 py-3 text-sm text-foreground focus:outline-none"
              )}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label={t("Email Address *")}
            htmlFor="contact-email"
            error={formCtrl.error("email")}
          >
            <input
              id="contact-email"
              type="email"
              value={formCtrl.values.email}
              onChange={(e) => formCtrl.setValue("email", e.target.value)}
              onBlur={() => formCtrl.touch("email")}
              placeholder="you@example.com"
              className={formCtrl.fieldClass(
                "email",
                "w-full rounded-xl border bg-white px-4 py-3 text-sm text-foreground focus:outline-none"
              )}
            />
          </FormField>
          <FormField
            label={t("Purpose")}
            htmlFor="contact-interest"
            error={formCtrl.error("interest")}
          >
            <select
              id="contact-interest"
              value={formCtrl.values.interest}
              onChange={(e) => formCtrl.setValue("interest", e.target.value)}
              className={formCtrl.fieldClass(
                "interest",
                "w-full rounded-xl border bg-white px-4 py-3 text-sm text-foreground focus:outline-none"
              )}
            >
              {INTEREST_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          label={t("Message *")}
          htmlFor="contact-message"
          error={formCtrl.error("message")}
          className="flex-1 flex flex-col"
        >
          <textarea
            id="contact-message"
            rows={5}
            value={formCtrl.values.message}
            onChange={(e) => formCtrl.setValue("message", e.target.value)}
            onBlur={() => formCtrl.touch("message")}
            placeholder={t("How would you like to connect or volunteer with the Trust?")}
            className={formCtrl.fieldClass(
              "message",
              "w-full flex-1 min-h-[140px] rounded-xl border bg-white px-4 py-3 text-sm text-foreground focus:outline-none"
            )}
          />
        </FormField>
      </div>
    </BaseForm>
  );
}
