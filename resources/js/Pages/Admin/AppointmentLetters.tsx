import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Download, Eye, FileBadge2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { AppointmentLetterItem, MemberProfileItem, SharedPageProps } from "@/types/trust";

interface AdminAppointmentLettersProps {
  letters: AppointmentLetterItem[];
  members: Array<{
    id: number;
    name: string;
    email: string;
    member_profile?: MemberProfileItem | null;
  }>;
}

export default function AdminAppointmentLetters({
  letters,
  members,
}: AdminAppointmentLettersProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      user_id: members[0]?.id ? String(members[0].id) : "",
      role_title: "",
      department: "Charitable Welfare & Seva Committee",
      effective_date: new Date().toISOString().slice(0, 10),
      valid_until: "",
      terms_summary:
        "You are hereby appointed to serve in the designated role at Shri Rameshwar Hanuman Dham Mandir Trust, Madhinath, Bareilly and uphold all Trust bylaws and charitable duties.",
    },
    rules: {
      user_id: validators.required("Please select a member."),
      role_title: validators.compose(
        validators.required(),
        validators.minLength(2)
      ),
      effective_date: validators.required(),
      terms_summary: validators.compose(
        validators.required(),
        validators.minLength(10)
      ),
    },
    validate: (vals, _files, translate) => {
      const extra: Record<string, string> = {};
      if (
        vals.valid_until &&
        vals.effective_date &&
        vals.valid_until < vals.effective_date
      ) {
        extra.valid_until = translate(
          "Valid Until must be on or after the Effective Date."
        );
      }
      return extra;
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/admin/appointment-letters", vals, {
      onSuccess: () =>
        formCtrl.reset({
          ...vals,
          role_title: "",
          valid_until: "",
        }),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Appointment Letters">
      <Head title={t("Appointment Letters")} />

      <BaseForm
        title={t("Issue Official Appointment Letter")}
        icon={FileBadge2}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Generate, Issue & Email Letter PDF")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField error={formCtrl.error("user_id")}>
            <select
              value={formCtrl.values.user_id}
              onChange={(e) => formCtrl.setValue("user_id", e.target.value)}
              onBlur={() => formCtrl.touch("user_id")}
              className={formCtrl.fieldClass("user_id")}
            >
              <option value="">{t("Select Member *")}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.member_profile?.membership_number || m.email})
                </option>
              ))}
            </select>
          </FormField>

          <FormField error={formCtrl.error("role_title")}>
            <input
              type="text"
              placeholder={t("Appointed Role / Designation *")}
              value={formCtrl.values.role_title}
              onChange={(e) => formCtrl.setValue("role_title", e.target.value)}
              onBlur={() => formCtrl.touch("role_title")}
              className={formCtrl.fieldClass("role_title")}
            />
          </FormField>

          <FormField error={formCtrl.error("department")}>
            <input
              type="text"
              placeholder={t("Department / Committee")}
              value={formCtrl.values.department}
              onChange={(e) => formCtrl.setValue("department", e.target.value)}
              onBlur={() => formCtrl.touch("department")}
              className={formCtrl.fieldClass("department")}
            />
          </FormField>

          <FormField error={formCtrl.error("effective_date")}>
            <input
              type="date"
              value={formCtrl.values.effective_date}
              onChange={(e) =>
                formCtrl.setValue("effective_date", e.target.value)
              }
              onBlur={() => formCtrl.touch("effective_date")}
              className={formCtrl.fieldClass("effective_date")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <FormField className="sm:col-span-3" error={formCtrl.error("terms_summary")}>
            <textarea
              rows={2}
              value={formCtrl.values.terms_summary}
              onChange={(e) =>
                formCtrl.setValue("terms_summary", e.target.value)
              }
              onBlur={() => formCtrl.touch("terms_summary")}
              className={formCtrl.fieldClass("terms_summary")}
            />
          </FormField>
          <FormField error={formCtrl.error("valid_until")}>
            <label className="block text-[11px] font-semibold text-muted mb-1">
              {t("Valid Until (Optional)")}
            </label>
            <input
              type="date"
              value={formCtrl.values.valid_until}
              onChange={(e) =>
                formCtrl.setValue("valid_until", e.target.value)
              }
              onBlur={() => formCtrl.touch("valid_until")}
              className={formCtrl.fieldClass(
                "valid_until",
                "w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-foreground focus:outline-none"
              )}
            />
          </FormField>
        </div>
      </BaseForm>

      <div className="rounded-3xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto lg:overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5 first:rounded-tl-3xl">{t("Letter No.")}</th>
                <th className="px-5 py-3.5">{t("Member")}</th>
                <th className="px-5 py-3.5">{t("Role & Committee")}</th>
                <th className="px-5 py-3.5">{t("Effective")}</th>
                <th className="px-5 py-3.5">{t("Status")}</th>
                <th className="px-5 py-3.5 text-right last:rounded-tr-3xl">{t("PDF")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {letters.map((l) => (
                <tr key={l.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                    {l.letter_number}
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{l.user?.name}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-maroon">{l.role_title}</div>
                    <div className="text-xs text-muted">{l.department}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {new Date(l.effective_date).toLocaleDateString(dateLocale)}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        router.patch(`/admin/appointment-letters/${l.id}/toggle`)
                      }
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase cursor-pointer ${
                        l.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t(l.status)}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <IconActionButton
                        icon={Eye}
                        label={t("Preview PDF")}
                        onClick={() =>
                          setPreviewDoc({
                            title: `${t("Appointment Letters")} — ${l.user?.name || l.letter_number}`,
                            subtitle: `${l.letter_number} • ${l.role_title}`,
                            previewUrl: `/admin/appointment-letters/${l.id}/pdf?preview=1`,
                            downloadUrl: `/admin/appointment-letters/${l.id}/pdf`,
                          })
                        }
                      />
                      <IconActionLink
                        icon={Download}
                        label={t("Download Letter PDF")}
                        href={`/admin/appointment-letters/${l.id}/pdf`}
                        tooltipAlign="right"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PdfViewerModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalLayout>
  );
}
