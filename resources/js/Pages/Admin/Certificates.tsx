import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Award, Ban, CheckCircle2, Download, Eye } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { CertificateItem, SharedPageProps } from "@/types/trust";

interface AdminCertificatesProps {
  certificates: CertificateItem[];
  members: Array<{
    id: number;
    name: string;
    email: string;
    member_profile?: { membership_number: string } | null;
  }>;
}

const CERTIFICATE_CATEGORIES = [
  "Appreciation",
  "Award",
  "Donor Recognition",
  "Volunteer Seva",
];

export default function AdminCertificates({
  certificates,
  members,
}: AdminCertificatesProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);

  const formCtrl = useValidatedForm({
    initialValues: {
      user_id: "",
      recipient_name: "",
      recipient_email: "",
      title: "",
      category: "Appreciation",
      citation: "",
      issued_date: new Date().toISOString().slice(0, 10),
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(3)),
      category: validators.required(),
      citation: validators.compose(
        validators.required(),
        validators.minLength(10)
      ),
      issued_date: validators.required(),
      recipient_email: validators.email(),
    },
    validate: (vals, _files, translate) => {
      const errs: Record<string, string> = {};
      if (!vals.user_id && !vals.recipient_name.trim()) {
        errs.recipient_name = translate(
          "Please select a member or enter a recipient name."
        );
      }
      return errs;
    },
    serverErrors,
  });

  const handleMemberSelect = (userId: string) => {
    formCtrl.setValue("user_id", userId);
    const chosen = members.find((m) => String(m.id) === userId);
    if (chosen) {
      formCtrl.setValue("recipient_name", chosen.name);
      formCtrl.setValue("recipient_email", chosen.email);
    }
  };

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post(
      "/admin/certificates",
      {
        ...vals,
        user_id: vals.user_id ? Number(vals.user_id) : null,
      },
      {
        onSuccess: () => formCtrl.reset(),
        onFinish: () => setSubmitting(false),
      }
    );
  });

  return (
    <PortalLayout portal="admin" title="Certificates">
      <Head title={t("Award & Appreciation Certificates")} />

      <BaseForm
        title={t("Issue Award / Appreciation Certificate")}
        icon={Award}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Issue Certificate & Email Recipient")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label={t("Link Member Account (Optional)")}
            error={formCtrl.error("user_id")}
          >
            <select
              value={formCtrl.values.user_id}
              onChange={(e) => handleMemberSelect(e.target.value)}
              className={formCtrl.fieldClass("user_id")}
            >
              <option value="">{t("External Recipient / Non-Member")}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                  {m.member_profile?.membership_number
                    ? ` (${m.member_profile.membership_number})`
                    : ""}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={t("Recipient Name *")}
            error={formCtrl.error("recipient_name")}
          >
            <input
              type="text"
              placeholder={t("Recipient Full Name *")}
              value={formCtrl.values.recipient_name}
              onChange={(e) =>
                formCtrl.setValue("recipient_name", e.target.value)
              }
              onBlur={() => formCtrl.touch("recipient_name")}
              className={formCtrl.fieldClass("recipient_name")}
            />
          </FormField>

          <FormField
            label={t("Recipient Email")}
            error={formCtrl.error("recipient_email")}
          >
            <input
              type="email"
              placeholder={t("Email to send PDF certificate (Optional)")}
              value={formCtrl.values.recipient_email}
              onChange={(e) =>
                formCtrl.setValue("recipient_email", e.target.value)
              }
              onBlur={() => formCtrl.touch("recipient_email")}
              className={formCtrl.fieldClass("recipient_email")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label={t("Certificate Title *")}
            error={formCtrl.error("title")}
          >
            <input
              type="text"
              placeholder={t("e.g. Certificate of Seva Appreciation")}
              value={formCtrl.values.title}
              onChange={(e) => formCtrl.setValue("title", e.target.value)}
              onBlur={() => formCtrl.touch("title")}
              className={formCtrl.fieldClass("title")}
            />
          </FormField>

          <FormField
            label={t("Category *")}
            error={formCtrl.error("category")}
          >
            <select
              value={formCtrl.values.category}
              onChange={(e) => formCtrl.setValue("category", e.target.value)}
              className={formCtrl.fieldClass("category")}
            >
              {CERTIFICATE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(cat)}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={t("Issued Date *")}
            error={formCtrl.error("issued_date")}
          >
            <input
              type="date"
              value={formCtrl.values.issued_date}
              onChange={(e) => formCtrl.setValue("issued_date", e.target.value)}
              onBlur={() => formCtrl.touch("issued_date")}
              className={formCtrl.fieldClass("issued_date")}
            />
          </FormField>
        </div>

        <FormField
          label={t("Citation / Honour Statement *")}
          error={formCtrl.error("citation")}
        >
          <textarea
            rows={3}
            placeholder={t("Describe the seva, patronage, or achievement recognized by this certificate *")}
            value={formCtrl.values.citation}
            onChange={(e) => formCtrl.setValue("citation", e.target.value)}
            onBlur={() => formCtrl.touch("citation")}
            className={formCtrl.fieldClass("citation")}
          />
        </FormField>
      </BaseForm>

      <div className="space-y-3">
        <h2 className="font-serif text-xl font-bold text-maroon">
          {t("Issued Certificates")}
        </h2>

        {certificates.length === 0 ? (
          <div className="rounded-2xl border border-border bg-white p-10 text-center text-sm text-muted">
            {t("No certificates have been issued yet.")}
          </div>
        ) : (
          <div className="space-y-3">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl border border-border bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-primary">
                      {cert.certificate_number}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        cert.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t(cert.status)}
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-maroon">
                      {t(cert.category)}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {cert.title} — {cert.recipient_name}
                  </h3>
                  <p className="text-xs text-muted line-clamp-2">
                    {cert.citation}
                  </p>
                  <p className="text-[11px] text-muted">
                    {t("Issued:")} {cert.issued_date.slice(0, 10)}
                    {cert.recipient_email ? ` • ${cert.recipient_email}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <IconActionButton
                    icon={Eye}
                    label={t("Preview PDF")}
                    onClick={() =>
                      setPreviewDoc({
                        title: `${cert.title} — ${cert.recipient_name}`,
                        subtitle: cert.certificate_number,
                        previewUrl: `/admin/certificates/${cert.id}/pdf?preview=1`,
                        downloadUrl: `/admin/certificates/${cert.id}/pdf`,
                      })
                    }
                  />
                  <IconActionLink
                    icon={Download}
                    label={t("Download PDF")}
                    href={`/admin/certificates/${cert.id}/pdf`}
                    className="bg-primary text-white hover:bg-primary-hover"
                  />
                  <IconActionButton
                    icon={cert.status === "active" ? Ban : CheckCircle2}
                    label={
                      cert.status === "active"
                        ? t("Revoke Certificate")
                        : t("Reactivate Certificate")
                    }
                    tooltipAlign="right"
                    className={
                      cert.status === "active"
                        ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                        : "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                    }
                    onClick={() =>
                      router.patch(`/admin/certificates/${cert.id}/toggle`)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PdfViewerModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalLayout>
  );
}
