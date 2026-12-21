import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { CheckCircle2, Download, Eye, EyeOff, PlusCircle } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { PROGRAMS } from "@/data/programs";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { DonationRecord, SharedPageProps } from "@/types/trust";

interface AdminDonationsProps {
  donations: DonationRecord[];
  summary: {
    total_verified: number;
    total_online?: number;
    total_cash: number;
    pending_count: number;
    receipt_count: number;
  };
  gateway?: {
    configured: boolean;
    mode: "live" | "test" | "unconfigured";
    webhook_configured: boolean;
  };
}

export default function AdminDonations({
  donations,
  summary,
  gateway,
}: AdminDonationsProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [showCashForm, setShowCashForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);

  const cashCtrl = useValidatedForm({
    initialValues: {
      donor_name: "",
      donor_email: "",
      donor_phone: "",
      donor_city: "Bareilly",
      donor_address: "",
      donor_pan: "",
      amount: "1100",
      cause: "General Trust Fund (Seva & Welfare)",
      payment_mode: "cash",
      cash_book_ref: "",
      collected_by: "Trust Cashier",
      donated_at: new Date().toISOString().slice(0, 10),
      show_in_donor_list: true,
      hide_amount_publicly: false,
    },
    rules: {
      donor_name: validators.compose(
        validators.required(),
        validators.minLength(2)
      ),
      amount: validators.compose(
        validators.required(),
        validators.minNumber(1),
        validators.maxNumber(10000000)
      ),
      collected_by: validators.required(),
      donor_email: validators.email(),
      donor_phone: validators.phone(),
      donor_pan: validators.pan(),
    },
    serverErrors,
  });

  const handleCashSubmit = cashCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/admin/donations/cash", vals, {
      onSuccess: () => {
        setShowCashForm(false);
        cashCtrl.reset();
      },
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Donations & Cash Donation Receipts">
      <Head title={t("Donations & Cash Receipts")} />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Total Verified")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-primary">
            ₹{summary.total_verified.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Online Verified")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-sky-700">
            ₹{(summary.total_online ?? Math.max(0, summary.total_verified - summary.total_cash)).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Cash Donations")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-maroon">
            ₹{summary.total_cash.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Receipts Issued")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-emerald-700">
            {summary.receipt_count}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Pending Pledges")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-amber-700">
            {summary.pending_count}
          </div>
        </div>
      </div>

      {/* Gateway Status Banner */}
      {gateway && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
            gateway.configured
              ? gateway.mode === "live"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-sky-200 bg-sky-50 text-sky-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold uppercase tracking-wider">
              {gateway.configured
                ? gateway.mode === "live"
                  ? t("Razorpay Live Mode Active")
                  : t("Razorpay Test Mode Active")
                : t("Razorpay Gateway Not Configured")}
            </span>
            <span>•</span>
            <span>
              {gateway.configured
                ? gateway.webhook_configured
                  ? t("Webhook signature verification enabled.")
                  : t("Add RAZORPAY_WEBHOOK_SECRET in .env to enable automated webhook reconciliation.")
                : t("Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET & RAZORPAY_WEBHOOK_SECRET in .env to enable instant UPI/Card checkout.")}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t("Record offline cash/cheque offerings for instant Cash Donation Receipts, or verify online UPI pledges.")}
        </p>
        <button
          type="button"
          onClick={() => setShowCashForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          {t("Record Cash Donation & Issue Receipt")}
        </button>
      </div>

      {showCashForm && (
        <BaseForm
          variant="highlight"
          title={t("New Cash / Cheque Donation Receipt")}
          onSubmit={handleCashSubmit}
          isDirty={cashCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={t("Issue Cash Donation Receipt Now")}
          submitVariant="maroon"
          validationBanner={cashCtrl.validationBanner}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField error={cashCtrl.error("donor_name")}>
              <input
                type="text"
                placeholder={t("Donor Full Name *")}
                value={cashCtrl.values.donor_name}
                onChange={(e) =>
                  cashCtrl.setValue("donor_name", e.target.value)
                }
                onBlur={() => cashCtrl.touch("donor_name")}
                className={cashCtrl.fieldClass("donor_name")}
              />
            </FormField>
            <FormField error={cashCtrl.error("amount")}>
              <input
                type="number"
                min={1}
                placeholder={t("Amount (INR) *")}
                value={cashCtrl.values.amount}
                onChange={(e) => cashCtrl.setValue("amount", e.target.value)}
                onBlur={() => cashCtrl.touch("amount")}
                className={cashCtrl.fieldClass("amount")}
              />
            </FormField>
            <FormField error={cashCtrl.error("payment_mode")}>
              <select
                value={cashCtrl.values.payment_mode}
                onChange={(e) =>
                  cashCtrl.setValue("payment_mode", e.target.value)
                }
                className={cashCtrl.fieldClass("payment_mode")}
              >
                <option value="cash">{t("Cash Donation")}</option>
                <option value="cheque">{t("Cheque")}</option>
              </select>
            </FormField>
            <FormField error={cashCtrl.error("cause")}>
              <select
                value={cashCtrl.values.cause}
                onChange={(e) => cashCtrl.setValue("cause", e.target.value)}
                className={cashCtrl.fieldClass("cause")}
              >
                <option value="General Trust Fund (Seva & Welfare)">
                  {t("General Trust Fund (Seva & Welfare)")}
                </option>
                {PROGRAMS.map((p) => (
                  <option key={p.slug} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField error={cashCtrl.error("collected_by")}>
              <input
                type="text"
                placeholder={t("Collected By (Receiver Name) *")}
                value={cashCtrl.values.collected_by}
                onChange={(e) =>
                  cashCtrl.setValue("collected_by", e.target.value)
                }
                onBlur={() => cashCtrl.touch("collected_by")}
                className={cashCtrl.fieldClass("collected_by")}
              />
            </FormField>
            <FormField error={cashCtrl.error("cash_book_ref")}>
              <input
                type="text"
                placeholder={t("Cash Book / Voucher Ref")}
                value={cashCtrl.values.cash_book_ref}
                onChange={(e) =>
                  cashCtrl.setValue("cash_book_ref", e.target.value)
                }
                className={cashCtrl.fieldClass("cash_book_ref")}
              />
            </FormField>
            <FormField error={cashCtrl.error("donor_email")}>
              <input
                type="email"
                placeholder={t("Donor Email (to auto-email PDF)")}
                value={cashCtrl.values.donor_email}
                onChange={(e) =>
                  cashCtrl.setValue("donor_email", e.target.value)
                }
                onBlur={() => cashCtrl.touch("donor_email")}
                className={cashCtrl.fieldClass("donor_email")}
              />
            </FormField>
            <FormField error={cashCtrl.error("donor_phone")}>
              <input
                type="text"
                placeholder={t("Donor Phone")}
                value={cashCtrl.values.donor_phone}
                onChange={(e) =>
                  cashCtrl.setValue("donor_phone", e.target.value)
                }
                onBlur={() => cashCtrl.touch("donor_phone")}
                className={cashCtrl.fieldClass("donor_phone")}
              />
            </FormField>
            <FormField error={cashCtrl.error("donor_pan")}>
              <input
                type="text"
                placeholder={t("Donor PAN (Optional)")}
                value={cashCtrl.values.donor_pan}
                onChange={(e) =>
                  cashCtrl.setValue("donor_pan", e.target.value.toUpperCase())
                }
                onBlur={() => cashCtrl.touch("donor_pan")}
                className={cashCtrl.fieldClass(
                  "donor_pan",
                  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm uppercase text-foreground focus:outline-none"
                )}
              />
            </FormField>
            <FormField error={cashCtrl.error("donor_city")}>
              <input
                type="text"
                placeholder={t("City")}
                value={cashCtrl.values.donor_city}
                onChange={(e) =>
                  cashCtrl.setValue("donor_city", e.target.value)
                }
                className={cashCtrl.fieldClass("donor_city")}
              />
            </FormField>
            <FormField error={cashCtrl.error("donor_address")}>
              <input
                type="text"
                placeholder={t("Address")}
                value={cashCtrl.values.donor_address}
                onChange={(e) =>
                  cashCtrl.setValue("donor_address", e.target.value)
                }
                className={cashCtrl.fieldClass("donor_address")}
              />
            </FormField>
            <FormField error={cashCtrl.error("donated_at")}>
              <input
                type="date"
                value={cashCtrl.values.donated_at}
                onChange={(e) =>
                  cashCtrl.setValue("donated_at", e.target.value)
                }
                className={cashCtrl.fieldClass("donated_at")}
              />
            </FormField>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={cashCtrl.values.show_in_donor_list}
              onChange={(e) =>
                cashCtrl.setValue("show_in_donor_list", e.target.checked)
              }
            />
            {t("Show in public List of Donors")}
          </label>
        </BaseForm>
      )}

      <div className="rounded-3xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto lg:overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5 first:rounded-tl-3xl">{t("Receipt / Ref")}</th>
                <th className="px-5 py-3.5">{t("Donor")}</th>
                <th className="px-5 py-3.5">{t("Cause & Mode")}</th>
                <th className="px-5 py-3.5">{t("Amount")}</th>
                <th className="px-5 py-3.5">{t("Donor List")}</th>
                <th className="px-5 py-3.5 text-right last:rounded-tr-3xl">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {donations.map((d) => (
                <tr key={d.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                    {d.receipt_number || t("Pledge #:id", { id: d.id })}
                    {d.transaction_ref && (
                      <div className="text-[11px] font-normal text-muted">
                        Txn: {d.transaction_ref}
                      </div>
                    )}
                    {d.gateway_payment_id && (
                      <div className="text-[11px] font-normal text-sky-700">
                        Rzp: {d.gateway_payment_id}
                      </div>
                    )}
                    {d.gateway_order_id && !d.gateway_payment_id && (
                      <div className="text-[11px] font-normal text-muted">
                        Order: {d.gateway_order_id}
                      </div>
                    )}
                    {d.cash_book_ref && (
                      <div className="text-[11px] font-normal text-muted">
                        CB: {d.cash_book_ref}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-maroon">{d.donor_name}</div>
                    <div className="text-xs text-muted">
                      {d.donor_email || d.donor_phone || t("No contact")}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div>{d.cause}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded-full bg-surface px-2 py-0.5 font-semibold uppercase text-maroon">
                        {d.payment_mode.replace("_", " ")}
                      </span>
                      {d.gateway === "razorpay" && (
                        <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 font-semibold uppercase text-sky-800">
                          {d.gateway_method ? `RZP ${d.gateway_method}` : "RAZORPAY"}
                        </span>
                      )}
                      {d.status === "payment_failed" && (
                        <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-700">
                          {t("Failed")}
                        </span>
                      )}
                      {d.status === "payment_pending" && (
                        <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                          {t("Awaiting Checkout")}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-serif font-bold text-primary">
                    ₹{d.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5">
                    <IconActionButton
                      icon={d.show_in_donor_list ? Eye : EyeOff}
                      label={
                        d.show_in_donor_list
                          ? t("Visible on Donor Wall — Click to Hide")
                          : t("Hidden from Donor Wall — Click to Show")
                      }
                      onClick={() =>
                        router.patch(`/admin/donations/${d.id}/visibility`)
                      }
                      className={
                        d.show_in_donor_list
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "border border-border bg-surface text-muted hover:bg-surface-strong hover:text-maroon"
                      }
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {d.status === "receipt_issued" ? (
                      <div className="inline-flex items-center justify-end gap-2">
                        <IconActionButton
                          icon={Eye}
                          label={t("Preview Receipt PDF")}
                          onClick={() =>
                            setPreviewDoc({
                              title: `${t("Receipt PDF")} — ${d.donor_name}`,
                              subtitle: `${d.receipt_number || ""} • ₹${d.amount.toLocaleString("en-IN")}`,
                              previewUrl: `/admin/donations/${d.id}/receipt-pdf?preview=1`,
                              downloadUrl: `/admin/donations/${d.id}/receipt-pdf`,
                            })
                          }
                        />
                        <IconActionLink
                          icon={Download}
                          label={t("Download Receipt PDF")}
                          href={`/admin/donations/${d.id}/receipt-pdf`}
                          tooltipAlign="right"
                        />
                      </div>
                    ) : d.status === "payment_failed" ? (
                      <span className="text-xs font-medium text-red-700">
                        {t("Payment Failed")}
                      </span>
                    ) : (
                      <div className="inline-flex items-center justify-end">
                        <IconActionButton
                          icon={CheckCircle2}
                          label={t("Verify & Issue Receipt")}
                          onClick={() =>
                            router.post(`/admin/donations/${d.id}/issue-receipt`)
                          }
                          tooltipAlign="right"
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        />
                      </div>
                    )}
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
