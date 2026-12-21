import { useState } from "react";
import { Head } from "@inertiajs/react";
import { Award, Download, Eye } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";
import type { CertificateItem } from "@/types/trust";

interface MemberCertificatesProps {
  certificates: CertificateItem[];
}

export default function MemberCertificates({
  certificates,
}: MemberCertificatesProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);

  return (
    <PortalLayout portal="member" title="My Certificates">
      <Head title={t("My Certificates")} />

      {certificates.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-10 text-center space-y-2">
          <Award className="h-10 w-10 text-primary/60 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("No Certificates Issued Yet")}
          </h2>
          <p className="text-sm text-muted">
            {t("When the Trust presents you with an Award or Appreciation Certificate, you can view and download its QR-verified PDF here.")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl border border-border bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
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
                <h2 className="font-serif text-xl font-bold text-maroon">
                  {cert.title}
                </h2>
                <p className="text-sm text-foreground/85 max-w-2xl">
                  {cert.citation}
                </p>
                <p className="text-xs text-muted">
                  {t("Issued:")}{" "}
                  {new Date(cert.issued_date).toLocaleDateString(dateLocale)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <IconActionButton
                  icon={Eye}
                  label={t("Preview PDF")}
                  onClick={() =>
                    setPreviewDoc({
                      title: `${cert.title} — ${cert.recipient_name}`,
                      subtitle: cert.certificate_number,
                      previewUrl: `/member/certificates/${cert.id}/pdf?preview=1`,
                      downloadUrl: `/member/certificates/${cert.id}/pdf`,
                    })
                  }
                />
                <IconActionLink
                  icon={Download}
                  label={t("Download PDF")}
                  href={`/member/certificates/${cert.id}/pdf`}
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
