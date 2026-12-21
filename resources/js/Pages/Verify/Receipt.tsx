import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { CheckCircle2, Search, ShieldAlert } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface VerifyReceiptProps {
  receiptNumber: string;
  searched?: boolean;
  found: boolean;
  donation: {
    receipt_number: string;
    donor_name: string;
    amount: number | null;
    cause: string;
    payment_mode: string;
    status?: string;
    donated_at: string;
    receipt_issued_at: string;
  } | null;
}

export default function VerifyReceipt({
  receiptNumber,
  searched = true,
  found,
  donation,
}: VerifyReceiptProps) {
  const { t } = useTranslation();
  const [inputNumber, setInputNumber] = useState(receiptNumber || "");
  const isVoided =
    donation?.status === "cancelled" || donation?.status === "refunded";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputNumber.trim();
    if (!cleaned) return;
    router.get("/receipt-verification", { receipt_number: cleaned });
  };

  return (
    <AppLayout>
      <Head title={`${t("Verify Receipt")} ${receiptNumber}`} />

      <div className="mx-auto max-w-xl px-4 py-16 space-y-6">
        <form onSubmit={handleSearch} className="rounded-2xl border border-border bg-white p-4 shadow-xs flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputNumber}
              onChange={(e) => setInputNumber(e.target.value)}
              placeholder={t("Enter Receipt No. (e.g. HDT/2026-27/0001)")}
              className="w-full rounded-xl border border-border pl-9 pr-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <button type="submit" className="rounded-xl bg-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-primary cursor-pointer">
            {t("Verify")}
          </button>
        </form>

        {searched && (
          <div className="rounded-3xl border border-border bg-white p-8 shadow-sm text-center space-y-5">
            {found && donation ? (
              <>
                {isVoided ? (
                  <ShieldAlert className="h-14 w-14 text-red-600 mx-auto" />
                ) : (
                  <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
                )}
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase ${
                    isVoided
                      ? "bg-red-100 text-red-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {isVoided
                    ? t("Receipt :status", { status: donation.status?.toUpperCase() || "CANCELLED" })
                    : t("Authentic Section 354(4) Receipt")}
                </span>
                <h1 className="font-serif text-2xl font-bold text-maroon">
                  {donation.receipt_number}
                </h1>
                <dl className="text-left rounded-2xl bg-surface/70 border border-border p-4 text-sm space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-muted">{t("Donor Name")}</dt>
                    <dd className="font-semibold text-maroon">{donation.donor_name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">{t("Amount")}</dt>
                    <dd className="font-serif font-bold text-primary">
                      {donation.amount !== null
                        ? `₹${donation.amount.toLocaleString("en-IN")}`
                        : t("Hidden for Privacy")}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">{t("Payment Mode")}</dt>
                    <dd className="uppercase font-medium">{donation.payment_mode.replace("_", " ")}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">{t("Purpose")}</dt>
                    <dd className="font-medium text-right">{donation.cause}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">{t("Donation Date")}</dt>
                    <dd className="font-medium">{donation.donated_at}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <>
                <ShieldAlert className="h-14 w-14 text-amber-600 mx-auto" />
                <h1 className="font-serif text-2xl font-bold text-maroon">
                  {t("Receipt Not Found")}
                </h1>
                <p className="text-sm text-muted">
                  {t("No verified donation receipt matched")} <strong>{receiptNumber}</strong>.
                </p>
              </>
            )}
            <Link
              href="/"
              className="inline-block rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-white"
            >
              {t("Return to Home")}
            </Link>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
