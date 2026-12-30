import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Download, FileSpreadsheet, FileText, Filter } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { CashFlowSummary, DonationRecord } from "@/types/trust";

interface ReportsProps {
  filters: {
    from: string;
    to: string;
    payment_mode: string;
    cause: string;
  };
  summary: {
    total_amount: number;
    receipt_count: number;
    cash_total: number;
    cheque_total: number;
    online_total: number;
    cancelled_total: number;
    members_total: number;
    members_active: number;
  };
  cashFlow?: CashFlowSummary;
  expenseBreakdown?: {
    byCategory: Array<{ category: string; count: number; amount: number }>;
    byPaymentMode: Array<{ mode: string; count: number; amount: number }>;
    byProgram: Array<{ program: string; income: number; spent: number; net: number; count: number }>;
  };
  byCause: Array<{ cause: string; count: number; amount: number }>;
  byMode: Array<{ mode: string; count: number; amount: number }>;
  byDonor: Array<{
    donor_name: string;
    donor_email?: string | null;
    donor_pan?: string | null;
    count: number;
    amount: number;
  }>;
  donations: DonationRecord[];
  causes: string[];
}

export default function AdminReports({
  filters,
  summary,
  cashFlow,
  expenseBreakdown,
  byCause,
  byMode,
  byDonor,
  causes,
}: ReportsProps) {
  const { t } = useTranslation();
  const [from, setFrom] = useState(filters.from);
  const [to, setTo] = useState(filters.to);
  const [paymentMode, setPaymentMode] = useState(filters.payment_mode);
  const [cause, setCause] = useState(filters.cause);

  const queryStr = new URLSearchParams({
    from,
    to,
    payment_mode: paymentMode,
    cause,
  }).toString();

  const applyFilters = () => {
    router.get("/admin/reports", { from, to, payment_mode: paymentMode, cause }, { preserveState: true });
  };

  return (
    <PortalLayout portal="admin" title="Financial & Member Reports">
      <Head title={t("Financial & Member Reports")} />

      {/* Filter Bar & Export Buttons */}
      <div className="rounded-3xl border border-border bg-white p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("From Date")}</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("To Date")}</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Payment Mode")}</label>
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm">
              <option value="All">{t("All Modes")}</option>
              <option value="online_upi">Online UPI</option>
              <option value="online_card">Online Card</option>
              <option value="online_netbanking">NetBanking</option>
              <option value="cash">Cash</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Cause / Seva")}</label>
            <select value={cause} onChange={(e) => setCause(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm">
              <option value="All">{t("All Causes")}</option>
              {causes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" onClick={applyFilters} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-maroon px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary cursor-pointer">
              <Filter className="h-3.5 w-3.5" />
              {t("Apply Filters")}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border">
          <a href={`/admin/reports/export/csv?type=donations&${queryStr}`} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {t("Export Donations CSV (10BD)")}
          </a>
          <a href={`/admin/reports/export/csv?type=expenses&${queryStr}`} className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {t("Export Expenses CSV")}
          </a>
          <a href={`/admin/reports/export/csv?type=cashflow&${queryStr}`} className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-primary">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {t("Export Cash Flow CSV")}
          </a>
          <a href={`/admin/reports/export/pdf?${queryStr}`} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover">
            <FileText className="h-3.5 w-3.5" />
            {t("Download PDF Report")}
          </a>
          <a href={`/admin/reports/export/csv?type=members&${queryStr}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface-strong">
            <Download className="h-3.5 w-3.5" />
            {t("Export Members CSV")}
          </a>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: t("Total Verified"), value: `₹${summary.total_amount.toLocaleString("en-IN")}`, cls: "text-primary" },
          { label: t("Online"), value: `₹${summary.online_total.toLocaleString("en-IN")}`, cls: "text-sky-700" },
          { label: t("Cash"), value: `₹${summary.cash_total.toLocaleString("en-IN")}`, cls: "text-maroon" },
          { label: t("Cheque"), value: `₹${summary.cheque_total.toLocaleString("en-IN")}`, cls: "text-amber-700" },
          { label: t("Receipts Issued"), value: String(summary.receipt_count), cls: "text-emerald-700" },
          { label: t("Cancelled/Refunded"), value: `₹${summary.cancelled_total.toLocaleString("en-IN")}`, cls: "text-red-700" },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-border bg-white p-4">
            <div className="text-[11px] font-semibold text-muted">{card.label}</div>
            <div className={`mt-1 font-serif text-xl font-bold ${card.cls}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Incoming vs Outgoing vs Remaining Balance */}
      {cashFlow && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="text-[11px] font-semibold text-emerald-800">{t("Remaining Balance (Overall)")}</div>
            <div className={`mt-1 font-serif text-xl font-bold ${cashFlow.remaining_total < 0 ? "text-red-700" : "text-emerald-800"}`}>
              ₹{cashFlow.remaining_total.toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] text-emerald-700">
              {t("Cash ₹:cash • Bank ₹:bank", {
                cash: cashFlow.remaining_cash.toLocaleString("en-IN"),
                bank: cashFlow.remaining_bank.toLocaleString("en-IN"),
              })}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-white p-4">
            <div className="text-[11px] font-semibold text-muted">{t("Opening Balance (Period)")}</div>
            <div className="mt-1 font-serif text-xl font-bold text-maroon">
              ₹{cashFlow.opening_total.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-white p-4">
            <div className="text-[11px] font-semibold text-muted">{t("Total Outgoing (Expenses + Refunds)")}</div>
            <div className="mt-1 font-serif text-xl font-bold text-red-700">
              −₹{cashFlow.outflow_total.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-white p-4">
            <div className="text-[11px] font-semibold text-muted">{t("Net Period Change")}</div>
            <div className={`mt-1 font-serif text-xl font-bold ${cashFlow.net_period_change < 0 ? "text-red-700" : "text-emerald-700"}`}>
              {cashFlow.net_period_change >= 0 ? "+" : "−"}₹{Math.abs(cashFlow.net_period_change).toLocaleString("en-IN")}
            </div>
          </div>
        </div>
      )}

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-border bg-white overflow-hidden">
          <div className="bg-surface px-5 py-3 border-b border-border font-serif font-bold text-maroon text-sm">
            {t("Collection by Cause / Seva")}
          </div>
          <table className="w-full text-sm text-left">
            <tbody className="divide-y divide-border/70">
              {byCause.length === 0 ? (
                <tr><td className="px-5 py-6 text-center text-muted text-xs">{t("No records in this period.")}</td></tr>
              ) : (
                byCause.map((row) => (
                  <tr key={row.cause}>
                    <td className="px-5 py-3">{row.cause}</td>
                    <td className="px-3 py-3 text-xs text-muted text-right">{row.count} rcpt</td>
                    <td className="px-5 py-3 font-serif font-bold text-primary text-right">₹{row.amount.toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-3xl border border-border bg-white overflow-hidden">
          <div className="bg-surface px-5 py-3 border-b border-border font-serif font-bold text-maroon text-sm">
            {t("Collection by Payment Mode")}
          </div>
          <table className="w-full text-sm text-left">
            <tbody className="divide-y divide-border/70">
              {byMode.length === 0 ? (
                <tr><td className="px-5 py-6 text-center text-muted text-xs">{t("No records in this period.")}</td></tr>
              ) : (
                byMode.map((row) => (
                  <tr key={row.mode}>
                    <td className="px-5 py-3 uppercase text-xs font-semibold text-maroon">{row.mode.replace("_", " ")}</td>
                    <td className="px-3 py-3 text-xs text-muted text-right">{row.count} rcpt</td>
                    <td className="px-5 py-3 font-serif font-bold text-primary text-right">₹{row.amount.toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expenses by Category */}
      {expenseBreakdown && (
        <div className="rounded-3xl border border-border bg-white overflow-hidden">
          <div className="bg-surface px-5 py-3 border-b border-border font-serif font-bold text-maroon text-sm">
            {t("Expenses by Category")}
          </div>
          <table className="w-full text-sm text-left">
            <tbody className="divide-y divide-border/70">
              {expenseBreakdown.byCategory.length === 0 ? (
                <tr><td className="px-5 py-6 text-center text-muted text-xs">{t("No paid expenses in this period.")}</td></tr>
              ) : (
                expenseBreakdown.byCategory.map((row) => (
                  <tr key={row.category}>
                    <td className="px-5 py-3">{t(row.category)}</td>
                    <td className="px-3 py-3 text-xs text-muted text-right">{row.count} voucher</td>
                    <td className="px-5 py-3 font-serif font-bold text-red-700 text-right">−₹{row.amount.toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Donor-Wise Report */}
      <div className="rounded-3xl border border-border bg-white overflow-hidden">
        <div className="bg-surface px-5 py-3 border-b border-border font-serif font-bold text-maroon text-sm">
          {t("Donor-Wise Summary (Top 100)")}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase tracking-wider text-muted border-b border-border">
              <tr>
                <th className="px-5 py-3">{t("Donor")}</th>
                <th className="px-5 py-3">{t("PAN")}</th>
                <th className="px-5 py-3 text-right">{t("Donations")}</th>
                <th className="px-5 py-3 text-right">{t("Total (INR)")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {byDonor.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-6 text-center text-muted text-xs">{t("No donor records in this period.")}</td></tr>
              ) : (
                byDonor.map((row, idx) => (
                  <tr key={`${row.donor_email || row.donor_name}-${idx}`}>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-maroon">{row.donor_name}</div>
                      <div className="text-xs text-muted">{row.donor_email || "—"}</div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{row.donor_pan || "—"}</td>
                    <td className="px-5 py-3 text-right text-xs">{row.count}</td>
                    <td className="px-5 py-3 text-right font-serif font-bold text-primary">₹{row.amount.toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PortalLayout>
  );
}
