import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Award, CheckCircle2, RotateCcw, Search, ShieldAlert } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface CertificateVerificationSearchProps {
  searched: boolean;
  found: boolean;
  certificateNumber: string;
  certificate: {
    certificate_number: string;
    recipient_name: string;
    title: string;
    category: string;
    citation: string;
    issued_date: string;
    status: "active" | "revoked";
  } | null;
}

export default function CertificateSearch({
  searched,
  found,
  certificateNumber,
  certificate,
}: CertificateVerificationSearchProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      certificate_number: certificateNumber || "",
    },
    rules: {
      certificate_number: validators.compose(
        validators.required(),
        validators.minLength(4)
      ),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post(
      "/certificate-verification",
      { certificate_number: vals.certificate_number.trim() },
      {
        preserveScroll: true,
        onFinish: () => setSubmitting(false),
      }
    );
  });

  return (
    <AppLayout>
      <Head title={t("Certificate Verification")} />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {t("Official QR Document Verification")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
            {t("Certificate Verification")}
          </h1>
          <p className="mt-3 text-base text-muted leading-relaxed">
            {t("Enter a Trust Award or Appreciation Certificate Number (e.g. HDT-CERT-2026-0001) to verify its authenticity and active status.")}
          </p>
        </div>

        <BaseForm
          title={t("Verify Certificate Number")}
          icon={Award}
          onSubmit={handleSubmit}
          isDirty={formCtrl.isDirty}
          isSubmitting={submitting}
          submitIcon={Search}
          submitLabel={t("Verify Certificate")}
          validationBanner={formCtrl.validationBanner}
          footerRight={
            searched ? (
              <Link
                href="/certificate-verification"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("Reset")}
              </Link>
            ) : undefined
          }
        >
          <FormField
            label={t("Certificate Number *")}
            error={formCtrl.error("certificate_number")}
          >
            <input
              type="text"
              placeholder="HDT-CERT-2026-0001"
              value={formCtrl.values.certificate_number}
              onChange={(e) =>
                formCtrl.setValue("certificate_number", e.target.value)
              }
              onBlur={() => formCtrl.touch("certificate_number")}
              className={formCtrl.fieldClass("certificate_number")}
            />
          </FormField>
        </BaseForm>

        {searched && (!found || !certificate) && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-lg font-bold text-red-900">
                {t("Certificate Not Found")}
              </h2>
              <p className="mt-1 text-sm text-red-800">
                {t("No official certificate matched")} <strong>{certificateNumber}</strong>.
              </p>
            </div>
          </div>
        )}

        {searched && found && certificate && (
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {certificate.status === "active" ? (
                  <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert className="h-8 w-8 text-red-600 shrink-0" />
                )}
                <div>
                  <span className="font-mono text-xs font-bold text-primary">
                    {certificate.certificate_number}
                  </span>
                  <h2 className="font-serif text-xl font-bold text-maroon">
                    {certificate.title}
                  </h2>
                </div>
              </div>
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                  certificate.status === "active"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {certificate.status === "active"
                  ? t("Verified Active Certificate")
                  : t("Certificate Revoked")}
              </span>
            </div>

            <dl className="rounded-2xl bg-surface/70 border border-border p-4 text-sm space-y-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("Recipient Name")}</dt>
                <dd className="font-semibold text-maroon">
                  {certificate.recipient_name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("Category")}</dt>
                <dd className="font-medium">{t(certificate.category)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("Issued Date")}</dt>
                <dd className="font-medium">{certificate.issued_date}</dd>
              </div>
            </dl>

            <p className="text-sm text-foreground/85 leading-relaxed">
              {certificate.citation}
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
