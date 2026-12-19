import { Head, Link } from "@inertiajs/react";
import { Download, Heart } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { DonationRecord } from "@/types/trust";

interface MemberDonationsProps {
  donations: DonationRecord[];
}

export default function MemberDonations({ donations }: MemberDonationsProps) {
  const { t } = useTranslation();
  return (
    <PortalLayout portal="member" title="My Donation Receipts">
      <Head title={t("My Donation Receipts")} />

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {t("Download your official Section 354(4) Donation & Cash Donation Receipts.")}
        </p>
        <Link
          href="/donate"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
        >
          <Heart className="h-3.5 w-3.5" />
          {t("New Donation")}
        </Link>
      </div>

      <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs">
        {donations.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted">
            {t("No donations recorded under your account email yet.")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
                <tr>
                  <th className="px-5 py-3.5">{t("Receipt No.")}</th>
                  <th className="px-5 py-3.5">{t("Cause")}</th>
                  <th className="px-5 py-3.5">{t("Mode")}</th>
                  <th className="px-5 py-3.5">{t("Amount")}</th>
                  <th className="px-5 py-3.5">{t("Status")}</th>
                  <th className="px-5 py-3.5 text-right">{t("PDF Receipt")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                      {d.receipt_number || t("Pledge #:id", { id: d.id })}
                    </td>
                    <td className="px-5 py-3.5">{d.cause}</td>
                    <td className="px-5 py-3.5 uppercase text-xs">
                      {d.payment_mode.replace("_", " ")}
                    </td>
                    <td className="px-5 py-3.5 font-serif font-bold text-primary">
                      ₹{d.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          d.status === "receipt_issued"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {d.status === "receipt_issued"
                          ? t("Receipt Issued")
                          : t("Pending Verification")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {d.status === "receipt_issued" ? (
                        <a
                          href={`/member/donations/${d.id}/receipt-pdf`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {t("Download PDF")}
                        </a>
                      ) : (
                        <span className="text-xs text-muted">{t("Awaiting Admin")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
