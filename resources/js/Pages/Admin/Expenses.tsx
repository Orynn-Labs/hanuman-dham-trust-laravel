import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Filter,
  Paperclip,
  PlusCircle,
  Settings,
  X,
  XCircle,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type {
  CashFlowSummary,
  ExpenseRecord,
  FinanceSettings,
  SharedPageProps,
} from "@/types/trust";

interface ExpensesPageProps {
  expenses: {
    data: ExpenseRecord[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url?: string | null;
    next_page_url?: string | null;
  };
  cashFlow: CashFlowSummary;
  financeSettings: FinanceSettings;
  categories: string[];
  paymentModes: Record<string, string>;
  programs: Array<{ id: number; title: string }>;
  filters: {
    search: string;
    category: string;
    payment_mode: string;
    status: string;
    from: string;
    to: string;
  };
}

export default function AdminExpenses({
  expenses,
  cashFlow,
  financeSettings,
  categories,
  paymentModes,
  programs,
  filters,
}: ExpensesPageProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ExpenseRecord | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const [search, setSearch] = useState(filters.search);
  const [category, setCategory] = useState(filters.category);
  const [paymentMode, setPaymentMode] = useState(filters.payment_mode);
  const [status, setStatus] = useState(filters.status);
  const [from, setFrom] = useState(filters.from);
  const [to, setTo] = useState(filters.to);

  const expenseCtrl = useValidatedForm({
    initialValues: {
      title: "",
      category: categories[0] ?? "Annadan & Bhandara",
      program_id: "",
      vendor_name: "",
      vendor_phone: "",
      amount: "",
      payment_mode: "cash",
      reference_number: "",
      expense_date: new Date().toISOString().slice(0, 10),
      paid_by: props.auth?.user?.name ?? "Trust Cashier",
      status: "paid",
      description: "",
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(2)),
      category: validators.required(),
      vendor_name: validators.compose(validators.required(), validators.minLength(2)),
      vendor_phone: validators.phone(),
      amount: validators.compose(
        validators.required(),
        validators.minNumber(1),
        validators.maxNumber(10000000)
      ),
      paid_by: validators.required(),
      expense_date: validators.required(),
    },
    fileRules: {
      bill_attachment: validators.clippingFile(5, false),
    },
    serverErrors,
  });

  const settingsCtrl = useValidatedForm({
    initialValues: {
      opening_cash_balance: String(financeSettings.opening_cash_balance),
      opening_bank_balance: String(financeSettings.opening_bank_balance),
      opening_balance_date: financeSettings.opening_balance_date,
      low_balance_alert_threshold: String(financeSettings.low_balance_alert_threshold),
    },
    rules: {
      opening_cash_balance: validators.compose(validators.required(), validators.minNumber(0)),
      opening_bank_balance: validators.compose(validators.required(), validators.minNumber(0)),
      opening_balance_date: validators.required(),
      low_balance_alert_threshold: validators.minNumber(0),
    },
    serverErrors,
  });

  const handleExpenseSubmit = expenseCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    Object.entries(vals).forEach(([k, v]) => {
      if (v !== "") payload.append(k, String(v));
    });
    if (files.bill_attachment) {
      payload.append("bill_attachment", files.bill_attachment);
    }

    router.post("/admin/expenses", payload, {
      forceFormData: true,
      onSuccess: () => {
        setShowExpenseForm(false);
        expenseCtrl.reset();
      },
      onFinish: () => setSubmitting(false),
    });
  });

  const handleSettingsSubmit = settingsCtrl.handleSubmit((vals) => {
    setSavingSettings(true);
    router.post("/admin/finance/settings", vals, {
      preserveScroll: true,
      onSuccess: () => {
        setShowSettings(false);
        settingsCtrl.rebase(vals);
      },
      onFinish: () => setSavingSettings(false),
    });
  });

  const applyFilters = () => {
    router.get(
      "/admin/expenses",
      { search, category, payment_mode: paymentMode, status, from, to },
      { preserveState: true }
    );
  };

  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget || cancelReason.trim().length < 5) return;
    setCancelling(true);
    router.post(
      `/admin/expenses/${cancelTarget.id}/cancel`,
      { reason: cancelReason.trim() },
      {
        preserveScroll: true,
        onSuccess: () => {
          setCancelTarget(null);
          setCancelReason("");
        },
        onFinish: () => setCancelling(false),
      }
    );
  };

  const lowBalanceAlert =
    cashFlow.low_balance_threshold > 0 &&
    cashFlow.remaining_total <= cashFlow.low_balance_threshold;

  return (
    <PortalLayout portal="admin" title="Expenses & Outgoing Cash Flow">
      <Head title={t("Expenses & Outgoing Cash Flow")} />

      {/* Low Balance Alert */}
      {lowBalanceAlert && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3 text-xs sm:text-sm text-amber-950"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            {t("Remaining balance (₹:balance) is at or below the alert threshold (₹:threshold).", {
              balance: cashFlow.remaining_total.toLocaleString("en-IN"),
              threshold: cashFlow.low_balance_threshold.toLocaleString("en-IN"),
            })}
          </span>
        </div>
      )}

      {/* Live Balance Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
          <div className="text-xs font-semibold text-emerald-800">{t("Remaining Balance")}</div>
          <div
            className={`mt-1 font-serif text-2xl font-bold ${
              cashFlow.remaining_total < 0 ? "text-red-700" : "text-emerald-800"
            }`}
          >
            ₹{cashFlow.remaining_total.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-emerald-700/90 mt-0.5">
            {t("Opening ₹:amt", { amt: cashFlow.opening_total.toLocaleString("en-IN") })}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Cash-in-Hand")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-maroon">
            ₹{cashFlow.remaining_cash.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Bank / Online Balance")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-sky-700">
            ₹{cashFlow.remaining_bank.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Total Incoming")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-primary">
            ₹{cashFlow.inflow_total.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="text-xs text-muted font-semibold">{t("Total Outgoing")}</div>
          <div className="mt-1 font-serif text-2xl font-bold text-red-700">
            ₹{cashFlow.outflow_total.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-muted mt-0.5">
            {t("Exp ₹:exp • Ref ₹:ref", {
              exp: cashFlow.outflow_expenses_total.toLocaleString("en-IN"),
              ref: cashFlow.outflow_refunds_total.toLocaleString("en-IN"),
            })}
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/cash-flow"
            className="rounded-full border border-border bg-white px-4 py-2 font-semibold text-maroon hover:bg-surface"
          >
            {t("View Full Cash Flow Ledger →")}
          </Link>
          <a
            href={`/admin/reports/export/csv?type=expenses&from=${from || "2000-01-01"}&to=${to || new Date().toISOString().slice(0, 10)}&payment_mode=${paymentMode}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 font-semibold text-maroon hover:bg-surface"
          >
            <Download className="h-3.5 w-3.5" />
            {t("Export CSV")}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            {t("Opening Balances")}
          </button>
          <button
            type="button"
            onClick={() => setShowExpenseForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            {t("Record Expense & Voucher")}
          </button>
        </div>
      </div>

      {/* Opening Balances Settings */}
      {showSettings && (
        <BaseForm
          title={t("Opening Balances & Low-Balance Alert")}
          subtitle={t("Set the Trust's initial cash-in-hand and bank balances prior to digital tracking.")}
          onSubmit={handleSettingsSubmit}
          isDirty={settingsCtrl.isDirty}
          isSubmitting={savingSettings}
          submitLabel={t("Save Opening Balances")}
          submitVariant="maroon"
          validationBanner={settingsCtrl.validationBanner}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField label={t("Opening Cash (INR)")} required error={settingsCtrl.error("opening_cash_balance")}>
              <input
                type="number"
                min={0}
                value={settingsCtrl.values.opening_cash_balance}
                onChange={(e) => settingsCtrl.setValue("opening_cash_balance", e.target.value)}
                className={settingsCtrl.fieldClass("opening_cash_balance")}
              />
            </FormField>
            <FormField label={t("Opening Bank / Online (INR)")} required error={settingsCtrl.error("opening_bank_balance")}>
              <input
                type="number"
                min={0}
                value={settingsCtrl.values.opening_bank_balance}
                onChange={(e) => settingsCtrl.setValue("opening_bank_balance", e.target.value)}
                className={settingsCtrl.fieldClass("opening_bank_balance")}
              />
            </FormField>
            <FormField label={t("As Of Date")} required error={settingsCtrl.error("opening_balance_date")}>
              <input
                type="date"
                value={settingsCtrl.values.opening_balance_date}
                onChange={(e) => settingsCtrl.setValue("opening_balance_date", e.target.value)}
                className={settingsCtrl.fieldClass("opening_balance_date")}
              />
            </FormField>
            <FormField label={t("Low Balance Alert (INR)")} hint={t("0 disables alert")} error={settingsCtrl.error("low_balance_alert_threshold")}>
              <input
                type="number"
                min={0}
                value={settingsCtrl.values.low_balance_alert_threshold}
                onChange={(e) => settingsCtrl.setValue("low_balance_alert_threshold", e.target.value)}
                className={settingsCtrl.fieldClass("low_balance_alert_threshold")}
              />
            </FormField>
          </div>
        </BaseForm>
      )}

      {/* New Expense Form */}
      {showExpenseForm && (
        <BaseForm
          variant="highlight"
          title={t("New Expense / Payment Voucher")}
          subtitle={t("Paid vouchers are immutable for audit integrity and can only be voided with a recorded reason.")}
          onSubmit={handleExpenseSubmit}
          isDirty={expenseCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={t("Save Expense & Generate Voucher")}
          submitVariant="maroon"
          validationBanner={expenseCtrl.validationBanner}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label={t("Expense Title")} required error={expenseCtrl.error("title")}>
              <input
                type="text"
                placeholder={t("e.g. Tuesday Bhandara Groceries")}
                value={expenseCtrl.values.title}
                onChange={(e) => expenseCtrl.setValue("title", e.target.value)}
                onBlur={() => expenseCtrl.touch("title")}
                className={expenseCtrl.fieldClass("title")}
              />
            </FormField>
            <FormField label={t("Category")} required error={expenseCtrl.error("category")}>
              <select
                value={expenseCtrl.values.category}
                onChange={(e) => expenseCtrl.setValue("category", e.target.value)}
                className={expenseCtrl.fieldClass("category")}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {t(cat)}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("Amount (INR)")} required error={expenseCtrl.error("amount")}>
              <input
                type="number"
                min={1}
                placeholder="0"
                value={expenseCtrl.values.amount}
                onChange={(e) => expenseCtrl.setValue("amount", e.target.value)}
                onBlur={() => expenseCtrl.touch("amount")}
                className={expenseCtrl.fieldClass("amount")}
              />
            </FormField>
            <FormField label={t("Vendor / Payee Name")} required error={expenseCtrl.error("vendor_name")}>
              <input
                type="text"
                placeholder={t("Shop / Supplier / Person")}
                value={expenseCtrl.values.vendor_name}
                onChange={(e) => expenseCtrl.setValue("vendor_name", e.target.value)}
                onBlur={() => expenseCtrl.touch("vendor_name")}
                className={expenseCtrl.fieldClass("vendor_name")}
              />
            </FormField>
            <FormField label={t("Vendor Phone")} error={expenseCtrl.error("vendor_phone")}>
              <input
                type="text"
                placeholder={t("Optional")}
                value={expenseCtrl.values.vendor_phone}
                onChange={(e) => expenseCtrl.setValue("vendor_phone", e.target.value)}
                onBlur={() => expenseCtrl.touch("vendor_phone")}
                className={expenseCtrl.fieldClass("vendor_phone")}
              />
            </FormField>
            <FormField label={t("Payment Mode")} required error={expenseCtrl.error("payment_mode")}>
              <select
                value={expenseCtrl.values.payment_mode}
                onChange={(e) => expenseCtrl.setValue("payment_mode", e.target.value)}
                className={expenseCtrl.fieldClass("payment_mode")}
              >
                {Object.entries(paymentModes).map(([key, label]) => (
                  <option key={key} value={key}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("Expense Date")} required error={expenseCtrl.error("expense_date")}>
              <input
                type="date"
                value={expenseCtrl.values.expense_date}
                onChange={(e) => expenseCtrl.setValue("expense_date", e.target.value)}
                className={expenseCtrl.fieldClass("expense_date")}
              />
            </FormField>
            <FormField label={t("Bill / UTR / Cheque Ref")} error={expenseCtrl.error("reference_number")}>
              <input
                type="text"
                placeholder={t("Invoice or transaction ref")}
                value={expenseCtrl.values.reference_number}
                onChange={(e) => expenseCtrl.setValue("reference_number", e.target.value)}
                className={expenseCtrl.fieldClass("reference_number")}
              />
            </FormField>
            <FormField label={t("Paid / Disbursed By")} required error={expenseCtrl.error("paid_by")}>
              <input
                type="text"
                value={expenseCtrl.values.paid_by}
                onChange={(e) => expenseCtrl.setValue("paid_by", e.target.value)}
                onBlur={() => expenseCtrl.touch("paid_by")}
                className={expenseCtrl.fieldClass("paid_by")}
              />
            </FormField>
            <FormField label={t("Linked Program / Seva")} error={expenseCtrl.error("program_id")}>
              <select
                value={expenseCtrl.values.program_id}
                onChange={(e) => expenseCtrl.setValue("program_id", e.target.value)}
                className={expenseCtrl.fieldClass("program_id")}
              >
                <option value="">{t("General Trust Expense")}</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label={t("Status")} error={expenseCtrl.error("status")}>
              <select
                value={expenseCtrl.values.status}
                onChange={(e) => expenseCtrl.setValue("status", e.target.value)}
                className={expenseCtrl.fieldClass("status")}
              >
                <option value="paid">{t("Paid (Deduct Immediately)")}</option>
                <option value="pending_approval">{t("Pending Approval")}</option>
              </select>
            </FormField>
            <FormField
              label={t("Attach Bill / Receipt (JPG, PNG, PDF)")}
              error={expenseCtrl.error("bill_attachment")}
              hint={t("Max 5 MB")}
            >
              <input
                key={expenseCtrl.resetKey}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => expenseCtrl.setFile("bill_attachment", e.target.files?.[0] ?? null)}
                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs"
              />
            </FormField>
          </div>
          <FormField label={t("Description / Notes")} error={expenseCtrl.error("description")}>
            <textarea
              rows={2}
              placeholder={t("Optional itemization or committee note")}
              value={expenseCtrl.values.description}
              onChange={(e) => expenseCtrl.setValue("description", e.target.value)}
              className={expenseCtrl.fieldClass("description")}
            />
          </FormField>
        </BaseForm>
      )}

      {/* Filter Bar */}
      <div className="rounded-3xl border border-border bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Search")}</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder={t("Voucher, title, vendor, ref...")}
            className="w-full rounded-xl border border-border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Category")}</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All Categories")}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{t(cat)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Mode")}</label>
          <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All Modes")}</option>
            {Object.entries(paymentModes).map(([key, label]) => (
              <option key={key} value={key}>{t(label)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Status")}</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All Status")}</option>
            <option value="paid">{t("Paid")}</option>
            <option value="pending_approval">{t("Pending")}</option>
            <option value="cancelled">{t("Cancelled")}</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("From")}</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("To")}</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
          </div>
          <button
            type="button"
            onClick={applyFilters}
            title={t("Apply Filters")}
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-maroon px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary cursor-pointer"
          >
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="rounded-3xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto lg:overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5 first:rounded-tl-3xl">{t("Voucher / Date")}</th>
                <th className="px-5 py-3.5">{t("Expense & Vendor")}</th>
                <th className="px-5 py-3.5">{t("Category & Mode")}</th>
                <th className="px-5 py-3.5">{t("Amount")}</th>
                <th className="px-5 py-3.5">{t("Status")}</th>
                <th className="px-5 py-3.5 text-right last:rounded-tr-3xl">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {expenses.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted">
                    {t("No expenses recorded yet. Click \"Record Expense & Voucher\" to log an outgoing transaction.")}
                  </td>
                </tr>
              ) : (
                expenses.data.map((exp) => (
                  <tr key={exp.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon whitespace-nowrap">
                      {exp.voucher_number}
                      <div className="text-[11px] font-normal text-muted">
                        {exp.expense_date.slice(0, 10)}
                      </div>
                      {exp.reference_number && (
                        <div className="text-[11px] font-normal text-muted">
                          Ref: {exp.reference_number}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-maroon">{exp.title}</div>
                      <div className="text-xs text-muted">
                        {exp.vendor_name} • {t("By :name", { name: exp.paid_by })}
                      </div>
                      {exp.program && (
                        <div className="text-[11px] text-primary font-medium">{exp.program.title}</div>
                      )}
                      {exp.status === "cancelled" && exp.cancellation_reason && (
                        <div className="text-[11px] text-red-700 mt-0.5">
                          {t("Void:")} {exp.cancellation_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div>{t(exp.category)}</div>
                      <span className="inline-block mt-0.5 rounded-full bg-surface px-2 py-0.5 font-semibold uppercase text-maroon">
                        {exp.payment_mode.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-serif font-bold text-red-700 whitespace-nowrap">
                      −₹{exp.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          exp.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : exp.status === "pending_approval"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {exp.status === "paid"
                          ? t("Paid")
                          : exp.status === "pending_approval"
                          ? t("Pending")
                          : t("Cancelled")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {exp.bill_attachment_path && (
                          <IconActionLink
                            icon={Paperclip}
                            label={t("View Attached Bill")}
                            href={`/admin/expenses/${exp.id}/attachment?preview=1`}
                          />
                        )}
                        <IconActionButton
                          icon={Eye}
                          label={t("Preview Voucher PDF")}
                          onClick={() =>
                            setPreviewDoc({
                              title: `${t("Payment Voucher")} — ${exp.voucher_number}`,
                              subtitle: `${exp.vendor_name} • ₹${exp.amount.toLocaleString("en-IN")}`,
                              previewUrl: `/admin/expenses/${exp.id}/voucher-pdf?preview=1`,
                              downloadUrl: `/admin/expenses/${exp.id}/voucher-pdf`,
                            })
                          }
                        />
                        <IconActionLink
                          icon={Download}
                          label={t("Download Voucher PDF")}
                          href={`/admin/expenses/${exp.id}/voucher-pdf`}
                        />
                        {exp.status === "pending_approval" && (
                          <IconActionButton
                            icon={CheckCircle2}
                            label={t("Approve & Mark Paid")}
                            onClick={() => router.post(`/admin/expenses/${exp.id}/approve`)}
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                          />
                        )}
                        {exp.status !== "cancelled" && (
                          <IconActionButton
                            icon={XCircle}
                            label={t("Cancel / Void Voucher")}
                            onClick={() => {
                              setCancelTarget(exp);
                              setCancelReason("");
                            }}
                            tooltipAlign="right"
                            className="border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {expenses.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border text-xs">
            <span className="text-muted">
              {t("Page :page of :last (:total total)", {
                page: expenses.current_page,
                last: expenses.last_page,
                total: expenses.total,
              })}
            </span>
            <div className="flex gap-2">
              {expenses.prev_page_url && (
                <Link href={expenses.prev_page_url} className="rounded-full border border-border px-3 py-1 font-semibold hover:bg-surface">
                  {t("Previous")}
                </Link>
              )}
              {expenses.next_page_url && (
                <Link href={expenses.next_page_url} className="rounded-full border border-border px-3 py-1 font-semibold hover:bg-surface">
                  {t("Next")}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Cancel / Void Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleCancelSubmit} className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif text-lg font-bold text-maroon">
                  {t("Cancel / Void Voucher")}
                </h2>
                <p className="text-xs text-muted">
                  {cancelTarget.voucher_number} — ₹{cancelTarget.amount.toLocaleString("en-IN")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-full p-1 text-muted hover:bg-surface cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <FormField label={t("Reason for Cancellation")} required hint={t("Minimum 5 characters — logged permanently in Audit Trail.")}>
              <textarea
                rows={3}
                required
                minLength={5}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder={t("e.g. Duplicate entry or payment reversed by bank.")}
                className="w-full rounded-xl border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
              >
                {t("Keep Voucher")}
              </button>
              <button
                type="submit"
                disabled={cancelling || cancelReason.trim().length < 5}
                className="rounded-full bg-red-700 px-5 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50 cursor-pointer"
              >
                {cancelling ? t("Cancelling...") : t("Confirm Void")}
              </button>
            </div>
          </form>
        </div>
      )}

      <PdfViewerModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </PortalLayout>
  );
}
