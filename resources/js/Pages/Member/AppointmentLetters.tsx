import { useState } from "react";
import { Head } from "@inertiajs/react";
import { Download, Eye, FileBadge2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";
import type { AppointmentLetterItem } from "@/types/trust";

interface MemberAppointmentLettersProps {
  letters: AppointmentLetterItem[];
}

export default function MemberAppointmentLetters({
  letters,
}: MemberAppointmentLettersProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  return (
    <PortalLayout portal="member" title="My Appointment Letters">
      <Head title={t("Appointment Letters")} />

      {letters.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-10 text-center space-y-2">
          <FileBadge2 className="h-10 w-10 text-primary/60 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("No Appointment Letters Issued Yet")}
          </h2>
          <p className="text-sm text-muted">
            {t("When the Trust appoints you to a seva role or committee, your official PDF letter will appear here.")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {letters.map((letter) => (
            <div
              key={letter.id}
              className="rounded-2xl border border-border bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {letter.letter_number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      letter.status === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {t(letter.status)}
                  </span>
                </div>
                <h2 className="font-serif text-xl font-bold text-maroon">
                  {letter.role_title}
                </h2>
                {letter.department && (
                  <p className="text-xs font-semibold text-muted">
                    {t("Department:")} {letter.department}
                  </p>
                )}
                <p className="text-sm text-foreground/85 max-w-2xl">
                  {letter.terms_summary}
                </p>
                <p className="text-xs text-muted">
                  {t("Effective:")} {new Date(letter.effective_date).toLocaleDateString(dateLocale)}
                  {letter.valid_until
                    ? ` • ${t("Valid Until:")} ${new Date(letter.valid_until).toLocaleDateString(dateLocale)}`
                    : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <IconActionButton
                  icon={Eye}
                  label={t("Preview PDF")}
                  onClick={() =>
                    setPreviewDoc({
                      title: `${t("Appointment Letters")} — ${letter.role_title}`,
                      subtitle: letter.letter_number,
                      previewUrl: `/member/appointment-letters/${letter.id}/pdf?preview=1`,
                      downloadUrl: `/member/appointment-letters/${letter.id}/pdf`,
                    })
                  }
                />
                <IconActionLink
                  icon={Download}
                  label={t("Download Letter PDF")}
                  href={`/member/appointment-letters/${letter.id}/pdf`}
                  tooltipAlign="right"
                  className="bg-primary text-white hover:bg-primary-hover"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <PdfViewerModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalLayout>
  );
}
