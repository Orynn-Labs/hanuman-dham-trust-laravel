import { Head, Link } from "@inertiajs/react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface VerifyCertificateProps {
  certificateNumber: string;
  found: boolean;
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

export default function VerifyCertificate({
  certificateNumber,
  found,
  certificate,
}: VerifyCertificateProps) {
  const { t } = useTranslation();

  return (
    <AppLayout>
      <Head title={`${t("Verify Certificate")} ${certificateNumber}`} />

      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm text-center space-y-5">
          {found && certificate ? (
            <>
              {certificate.status === "active" ? (
                <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
              ) : (
                <ShieldAlert className="h-14 w-14 text-red-600 mx-auto" />
              )}
              <span
                className={`inline-block rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                  certificate.status === "active"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {certificate.status === "active"
                  ? t("Verified Active Certificate")
                  : t("Certificate Revoked")}
              </span>
              <h1 className="font-serif text-2xl font-bold text-maroon">
                {certificate.title}
              </h1>
              <p className="font-mono text-xs font-bold text-primary">
                {certificate.certificate_number}
              </p>

              <dl className="text-left rounded-2xl bg-surface/70 border border-border p-4 text-sm space-y-2">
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

              <p className="text-xs text-muted leading-relaxed">
                {certificate.citation}
              </p>
            </>
          ) : (
            <>
              <ShieldAlert className="h-14 w-14 text-amber-600 mx-auto" />
              <h1 className="font-serif text-2xl font-bold text-maroon">
                {t("Certificate Not Found")}
              </h1>
              <p className="text-sm text-muted">
                {t("No official certificate matched")}{" "}
                <strong>{certificateNumber}</strong>.
              </p>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/certificate-verification"
              className="inline-block rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-maroon hover:bg-surface-strong"
            >
              {t("Verify Another Certificate")}
            </Link>
            <Link
              href="/"
              className="inline-block rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-white"
            >
              {t("Return to Home")}
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
