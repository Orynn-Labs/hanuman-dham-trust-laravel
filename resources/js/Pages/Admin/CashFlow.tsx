import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Eye, FileSpreadsheet, Filter } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";
import type { CashFlowEntry, CashFlowSummary } from "@/types/trust";

interface CashFlowProps {
  filters: {
    from: string;
    to: string;
    bucket: string;
    type: string;
  };
  summary: CashFlowSummary;
  entries: CashFlowEntry[];
}

export default function AdminCashFlow({ filters, summary, entries }: CashFlowProps) {
  const { t } = useTranslation();
  const [from, setFrom] = useState(filters.from);
  const [to, setTo] = useState(filters.to);
  const [bucket, setBucket] = useState(filters.bucket);
  const [type, setType] = useState(filters.type);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);

  const periodOpening =
    bucket === "cash"
      ? summary.opening_cash
      : bucket === "bank"
      ? summary.opening_bank
      : summary.opening_total;

  const periodInflow =
    bucket === "cash"
      ? summary.inflow_cash
      : bucket === "bank"
      ? summary.inflow_bank
      : summary.inflow_total;

  const periodOutflow =
    bucket === "cash"
      ? summary.outflow_cash
      : bucket === "bank"
      ? summary.outflow_bank
      : summary.outflow_total;

  const periodClosing =
    bucket === "cash"
      ? summary.remaining_cash
      : bucket === "bank"
      ? summary.remaining_bank
      : summary.remaining_total;

  const applyFilters = () => {
    router.get("/admin/cash-flow", { from, to, bucket, type }, { preserveState: true });
  };

  const csvUrl = `/admin/reports/export/csv?${new URLSearchParams({
    type: "cashflow",
    from,
    to,
    bucket,
  }).toString()}`;

  return (
    <PortalLayout portal="admin" title="Cash Flow Ledger & Balance">
      <Head title={t("Cash Flow Ledger & Balance")} />

      {/* Period Balance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs font-semibold text-muted">{t("Opening Balance (Period)")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-maroon">
            ₹{periodOpening.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-white p-5">
          <div className="text-xs font-semibold text-emerald-700">{t("Total Incoming (+)")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-emerald-700">
            +₹{periodInflow.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-red-200 bg-white p-5">
          <div className="text-xs font-semibold text-red-700">{t("Total Outgoing (−)")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-red-700">
            −₹{periodOutflow.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-primary/40 bg-surface/60 p-5">
          <div className="text-xs font-semibold text-maroon">{t("Closing / Remaining Balance")}</div>
          <div className={`mt-1 font-serif text-2xl font-bold ${periodClosing < 0 ? "text-red-700" : "text-primary"}`}>
            ₹{periodClosing.toLocaleString("en-IN")}
          </div>
          {bucket === "All" && (
            <div className="text-[11px] text-muted mt-0.5">
              {t("Cash ₹:cash • Bank ₹:bank", {
                cash: summary.remaining_cash.toLocaleString("en-IN"),
                bank: summary.remaining_bank.toLocaleString("en-IN"),
              })}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl border border-border bg-white p-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("From Date")}</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("To Date")}</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Account")}</label>
          <select value={bucket} onChange={(e) => setBucket(e.target.value)} className="rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All (Cash + Bank)")}</option>
            <option value="cash">{t("Cash-in-Hand Only")}</option>
            <option value="bank">{t("Bank / Online Only")}</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Entry Type")}</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All Entries")}</option>
            <option value="inflow">{t("Incoming Donations")}</option>
            <option value="expense">{t("Expenses")}</option>
            <option value="refund">{t("Refunds")}</option>
          </select>
        </div>
        <button
          type="button"
          onClick={applyFilters}
          className="inline-flex items-center gap-1.5 rounded-xl bg-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-primary cursor-pointer"
        >
          <Filter className="h-3.5 w-3.5" />
          {t("Apply")}
        </button>
        <a
          href={csvUrl}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 ml-auto"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {t("Export Ledger CSV")}
        </a>
      </div>

      {/* Ledger Table */}
      <div className="rounded-3xl border border-border bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-4 py-3.5">{t("Date")}</th>
                <th className="px-4 py-3.5">{t("Ref / Voucher")}</th>
                <th className="px-4 py-3.5">{t("Particulars")}</th>
                <th className="px-4 py-3.5">{t("Mode")}</th>
                <th className="px-4 py-3.5 text-right">{t("Credit (+)")}</th>
                <th className="px-4 py-3.5 text-right">{t("Debit (−)")}</th>
                <th className="px-4 py-3.5 text-right">{t("Running Balance")}</th>
                <th className="px-4 py-3.5 text-right">{t("Doc")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              <tr className="bg-surface/40 text-xs font-semibold text-maroon">
                <td className="px-4 py-3 whitespace-nowrap">{from}</td>
                <td className="px-4 py-3 font-mono">—</td>
                <td className="px-4 py-3">{t("Opening Balance Brought Forward")}</td>
                <td className="px-4 py-3 uppercase">{bucket}</td>
                <td className="px-4 py-3 text-right">—</td>
                <td className="px-4 py-3 text-right">—</td>
                <td className="px-4 py-3 text-right font-serif">₹{periodOpening.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 text-right">—</td>
              </tr>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-muted text-sm">
                    {t("No transactions found in this period and filter.")}
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.key}>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted">{entry.display_date}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-maroon whitespace-nowrap">{entry.reference}</td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-foreground">{entry.particulars}</div>
                      <div className="text-[11px] text-muted">{t(entry.category)}</div>
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <span className="rounded-full bg-surface px-2 py-0.5 uppercase font-semibold text-maroon">
                        {entry.payment_mode.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-serif font-bold text-emerald-700 whitespace-nowrap">
                      {entry.credit > 0 ? `+₹${entry.credit.toLocaleString("en-IN")}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-serif font-bold text-red-700 whitespace-nowrap">
                      {entry.debit > 0 ? `−₹${entry.debit.toLocaleString("en-IN")}` : "—"}
                    </td>
                    <td className={`px-4 py-3 text-right font-serif font-bold whitespace-nowrap ${entry.balance_after < 0 ? "text-red-700" : "text-maroon"}`}>
                      ₹{entry.balance_after.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {entry.document_url ? (
                        <IconActionButton
                          icon={Eye}
                          label={t("Preview PDF")}
                          onClick={() =>
                            setPreviewDoc({
                              title: entry.reference,
                              subtitle: entry.particulars,
                              previewUrl: entry.document_url!,
                              downloadUrl: entry.document_url!.replace("?preview=1", ""),
                            })
                          }
                          tooltipAlign="right"
                        />
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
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
