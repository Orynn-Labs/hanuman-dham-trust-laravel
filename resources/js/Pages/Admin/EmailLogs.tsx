import { Head, router } from "@inertiajs/react";
import { RefreshCw } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface EmailLogRow {
  id: number;
  action_name: string;
  recipient_email: string;
  recipient_name?: string | null;
  subject: string;
  status: "sent" | "failed" | "queued";
  error_message?: string | null;
  sent_at?: string | null;
  created_at: string;
}

interface AdminEmailLogsProps {
  logs: EmailLogRow[];
}

export default function AdminEmailLogs({ logs }: AdminEmailLogsProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  return (
    <PortalLayout portal="admin" title="Email Action Audit Logs">
      <Head title={t("Email Action Logs")} />

      <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5">{t("Action")}</th>
                <th className="px-5 py-3.5">{t("Recipient")}</th>
                <th className="px-5 py-3.5">{t("Subject")}</th>
                <th className="px-5 py-3.5">{t("Status")}</th>
                <th className="px-5 py-3.5">{t("Time")}</th>
                <th className="px-5 py-3.5 text-right">{t("Resend")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-maroon">
                    {log.action_name}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div className="font-semibold">{log.recipient_name || "—"}</div>
                    <div className="text-muted">{log.recipient_email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs max-w-xs truncate">
                    {log.subject}
                    {log.error_message && (
                      <div className="text-red-600">{log.error_message}</div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        log.status === "sent"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t(log.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-muted">
                    {new Date(log.created_at).toLocaleString(dateLocale)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        router.post(`/admin/email-logs/${log.id}/resend`)
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      {t("Resend")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalLayout>
  );
}
