import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { Search, ShieldCheck } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { AuditLogItem } from "@/types/trust";

interface AuditLogsProps {
  logs: {
    data: AuditLogItem[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url?: string | null;
    next_page_url?: string | null;
  };
  filters: {
    search: string;
    action: string;
  };
}

export default function AdminAuditLogs({ logs, filters }: AuditLogsProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState(filters.search);
  const [action, setAction] = useState(filters.action);

  const applyFilters = () => {
    router.get("/admin/audit-logs", { search, action }, { preserveState: true });
  };

  return (
    <PortalLayout portal="admin" title="Security & Financial Audit Logs">
      <Head title={t("Audit Logs")} />

      <div className="rounded-3xl border border-border bg-white p-5 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Search")}</label>
          <div className="relative">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyFilters()}
              placeholder={t("Description, action, or IP...")}
              className="w-full rounded-xl border border-border pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-maroon mb-1">{t("Category")}</label>
          <select value={action} onChange={(e) => setAction(e.target.value)} className="rounded-xl border border-border px-3 py-2 text-sm">
            <option value="All">{t("All Actions")}</option>
            <option value="auth.">{t("Authentication")}</option>
            <option value="donation.">{t("Donations & Receipts")}</option>
            <option value="membership.">{t("Membership")}</option>
            <option value="certificate.">{t("Certificates")}</option>
            <option value="appointment_letter.">{t("Appointment Letters")}</option>
            <option value="settings.">{t("Settings & CMS")}</option>
            <option value="report.">{t("Report Exports")}</option>
          </select>
        </div>
        <button type="button" onClick={applyFilters} className="rounded-xl bg-maroon px-5 py-2 text-xs font-semibold text-white hover:bg-primary cursor-pointer">
          {t("Filter")}
        </button>
      </div>

      <div className="rounded-3xl border border-border bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5">{t("Timestamp")}</th>
                <th className="px-5 py-3.5">{t("Action")}</th>
                <th className="px-5 py-3.5">{t("Actor")}</th>
                <th className="px-5 py-3.5">{t("Description")}</th>
                <th className="px-5 py-3.5">{t("IP")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {logs.data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted text-sm">
                    <ShieldCheck className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    {t("No audit entries matched your filter.")}
                  </td>
                </tr>
              ) : (
                logs.data.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-mono text-xs text-muted whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-maroon">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <div className="font-semibold text-foreground">{log.user?.name || t("System / Guest")}</div>
                      <div className="text-muted">{log.user?.email || "—"}</div>
                    </td>
                    <td className="px-5 py-3 text-xs text-foreground">{log.description}</td>
                    <td className="px-5 py-3 font-mono text-[11px] text-muted">{log.ip_address || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {logs.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border text-xs">
            <span className="text-muted">
              {t("Page :page of :last (:total total)", {
                page: logs.current_page,
                last: logs.last_page,
                total: logs.total,
              })}
            </span>
            <div className="flex gap-2">
              {logs.prev_page_url && (
                <Link href={logs.prev_page_url} className="rounded-full border border-border px-3 py-1 font-semibold hover:bg-surface">
                  {t("Previous")}
                </Link>
              )}
              {logs.next_page_url && (
                <Link href={logs.next_page_url} className="rounded-full border border-border px-3 py-1 font-semibold hover:bg-surface">
                  {t("Next")}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
