import { Head, Link } from "@inertiajs/react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface VerifyReceiptProps {
  receiptNumber: string;
  found: boolean;
  donation: {
    receipt_number: string;
    donor_name: string;
    amount: number;
    cause: string;
    payment_mode: string;
    donated_at: string;
    receipt_issued_at: string;
  } | null;
}

export default function VerifyReceipt({
  receiptNumber,
  found,
  donation,
}: VerifyReceiptProps) {
  const { t } = useTranslation();
  return (
    <AppLayout>
      <Head title={`${t("Verify Receipt")} ${receiptNumber}`} />

      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm text-center space-y-5">
          {found && donation ? (
            <>
              <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
                {t("Authentic Section 354(4) Receipt")}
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
                    ₹{donation.amount.toLocaleString("en-IN")}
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
      </div>
    </AppLayout>
  );
}
