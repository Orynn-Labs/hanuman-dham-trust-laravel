import { Head } from "@inertiajs/react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface InquiryRow {
  id: number;
  name: string;
  phone?: string | null;
  email: string;
  interest: string;
  message: string;
  created_at: string;
}

interface AdminInquiriesProps {
  inquiries: InquiryRow[];
}

export default function AdminInquiries({ inquiries }: AdminInquiriesProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  return (
    <PortalLayout portal="admin" title="Contact & Seva Inquiries">
      <Head title={t("Inquiries")} />

      <div className="space-y-3">
        {inquiries.length === 0 ? (
          <div className="rounded-3xl border border-border bg-white p-10 text-center text-sm text-muted">
            {t("No contact inquiries recorded yet.")}
          </div>
        ) : (
          inquiries.map((inq) => (
            <div
              key={inq.id}
              className="rounded-2xl border border-border bg-white p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif text-lg font-bold text-maroon">
                  {inq.name}
                </div>
                <span className="rounded-full bg-surface px-3 py-0.5 text-xs font-semibold text-primary">
                  {t(inq.interest)}
                </span>
              </div>
              <div className="text-xs text-muted">
                {inq.email} {inq.phone ? `• ${inq.phone}` : ""} •{" "}
                {new Date(inq.created_at).toLocaleString(dateLocale)}
              </div>
              <p className="text-sm text-foreground/85">{inq.message}</p>
            </div>
          ))
        )}
      </div>
    </PortalLayout>
  );
}
