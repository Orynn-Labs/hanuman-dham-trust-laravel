import { Head } from "@inertiajs/react";
import { Download, FileBadge2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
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

              <a
                href={`/member/appointment-letters/${letter.id}/pdf`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover shrink-0"
              >
                <Download className="h-4 w-4" />
                {t("Download Letter PDF")}
              </a>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
