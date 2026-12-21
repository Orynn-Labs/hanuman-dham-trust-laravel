import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
  AlertTriangle,
  MessageSquareWarning,
  Search,
  ShieldCheck,
} from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type {
  GrievanceStatus,
  PublicGrievanceItem,
  SharedPageProps,
} from "@/types/trust";

interface GrievancesStatusProps {
  searched: boolean;
  ticketQuery: string;
  matchedGrievance: PublicGrievanceItem | null;
  recentGrievances: PublicGrievanceItem[];
}

function statusBadgeClass(status: GrievanceStatus): string {
  switch (status) {
    case "Resolved":
      return "bg-emerald-100 text-emerald-800";
    case "In Review":
      return "bg-blue-100 text-blue-800";
    case "Closed":
      return "bg-stone-200 text-stone-700";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export default function GrievancesStatus({
  searched,
  ticketQuery,
  matchedGrievance,
  recentGrievances,
}: GrievancesStatusProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [lookingUp, setLookingUp] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      ticket: ticketQuery || "",
    },
    rules: {
      ticket: validators.compose(validators.required(), validators.minLength(4)),
    },
    serverErrors,
  });

  const handleLookup = formCtrl.handleSubmit((vals) => {
    setLookingUp(true);
    router.get(
      "/complain-status",
      { ticket: vals.ticket.trim() },
      {
        preserveScroll: true,
        onFinish: () => setLookingUp(false),
      }
    );
  });

  return (
    <AppLayout>
      <Head title={t("Track Complaint Status")} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t("Grievance Transparency")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
              {t("Track Complaint Status")}
            </h1>
            <p className="mt-3 text-base text-muted leading-relaxed">
              {t("Enter your Grievance Ticket ID to check current resolution progress. Personal contact information is masked for privacy protection.")}
            </p>
          </div>
          <Link
            href="/complain"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover shrink-0"
          >
            <MessageSquareWarning className="h-3.5 w-3.5" />
            {t("File New Complaint")}
          </Link>
        </div>

        <BaseForm
          title={t("Lookup by Ticket ID")}
          icon={Search}
          onSubmit={handleLookup}
          isDirty={formCtrl.isDirty}
          isSubmitting={lookingUp}
          submitLabel={t("Check Ticket Status")}
          validationBanner={formCtrl.validationBanner}
        >
          <FormField
            label={t("Grievance Ticket ID *")}
            error={formCtrl.error("ticket")}
          >
            <input
              type="text"
              placeholder="HDT-GRV-2026-0001"
              value={formCtrl.values.ticket}
              onChange={(e) => formCtrl.setValue("ticket", e.target.value)}
              onBlur={() => formCtrl.touch("ticket")}
              className={formCtrl.fieldClass("ticket")}
            />
          </FormField>
        </BaseForm>

        {searched && !matchedGrievance && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-base font-bold text-red-900">
                {t("Ticket Not Found")}
              </h2>
              <p className="mt-1 text-sm text-red-800">
                {t("No grievance record matched Ticket ID :ticket.", {
                  ticket: ticketQuery,
                })}
              </p>
            </div>
          </div>
        )}

        {matchedGrievance && (
          <div className="rounded-3xl border-2 border-primary/30 bg-white p-6 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-bold text-primary">
                  {matchedGrievance.ticket_number}
                </span>
                <h2 className="font-serif text-xl font-bold text-maroon">
                  {matchedGrievance.subject}
                </h2>
                <p className="text-xs text-muted">
                  {t(matchedGrievance.category)} • {t("Submitted by")}{" "}
                  {matchedGrievance.masked_complainant}
                  {matchedGrievance.submitted_at
                    ? ` • ${matchedGrievance.submitted_at}`
                    : ""}
                </p>
              </div>
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${statusBadgeClass(
                  matchedGrievance.status
                )}`}
              >
                {t(matchedGrievance.status)}
              </span>
            </div>

            {matchedGrievance.resolution_remarks && (
              <div className="rounded-2xl bg-surface/70 border border-border p-4 text-sm text-maroon">
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
                  {t("Administration Remarks")}
                </div>
                {matchedGrievance.resolution_remarks}
              </div>
            )}
          </div>
        )}

        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              {t("Public Grievance Status Log")}
            </h2>
          </div>

          {recentGrievances.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface/50 p-8 text-center text-sm text-muted">
              {t("No grievances have been filed yet.")}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-white">
              <table className="min-w-full text-left text-xs">
                <thead className="bg-surface text-maroon uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-bold">{t("Ticket ID")}</th>
                    <th className="px-4 py-3 font-bold">{t("Complainant")}</th>
                    <th className="px-4 py-3 font-bold">{t("Category & Subject")}</th>
                    <th className="px-4 py-3 font-bold">{t("Status")}</th>
                    <th className="px-4 py-3 font-bold">{t("Date")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {recentGrievances.map((item) => (
                    <tr key={item.ticket_number}>
                      <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                        {item.ticket_number}
                      </td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {item.masked_complainant}
                        {item.city ? ` (${item.city})` : ""}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[11px] font-semibold text-primary">
                          {t(item.category)}
                        </div>
                        <div className="font-medium text-maroon">
                          {item.subject}
                        </div>
                        {item.resolution_remarks && (
                          <div className="text-[11px] text-muted mt-0.5">
                            {t("Note:")} {item.resolution_remarks}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadgeClass(
                            item.status
                          )}`}
                        >
                          {t(item.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {item.submitted_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
