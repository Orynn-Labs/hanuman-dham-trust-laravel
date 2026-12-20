import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Download, Eye, FileBadge2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";
import type { AppointmentLetterItem, MemberProfileItem } from "@/types/trust";

interface AdminAppointmentLettersProps {
  letters: AppointmentLetterItem[];
  members: Array<{
    id: number;
    name: string;
    email: string;
    member_profile?: MemberProfileItem | null;
  }>;
}

export default function AdminAppointmentLetters({
  letters,
  members,
}: AdminAppointmentLettersProps) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  const [form, setForm] = useState({
    user_id: members[0]?.id ? String(members[0].id) : "",
    role_title: "",
    department: "Charitable Welfare & Seva Committee",
    effective_date: new Date().toISOString().slice(0, 10),
    valid_until: "",
    terms_summary:
      "You are hereby appointed to serve in the designated role at Shri Rameshwar Hanuman Dham Mandir Trust, Madhinath, Bareilly and uphold all Trust bylaws and charitable duties.",
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.post("/admin/appointment-letters", form, {
      onSuccess: () => setForm((f) => ({ ...f, role_title: "" })),
    });
  };

  return (
    <PortalLayout portal="admin" title="Appointment Letters">
      <Head title={t("Appointment Letters")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <FileBadge2 className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Issue Official Appointment Letter")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            required
            value={form.user_id}
            onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="">{t("Select Member *")}</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.member_profile?.membership_number || m.email})
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            placeholder={t("Appointed Role / Designation *")}
            value={form.role_title}
            onChange={(e) => setForm({ ...form, role_title: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />

          <input
            type="text"
            placeholder={t("Department / Committee")}
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />

          <input
            type="date"
            required
            value={form.effective_date}
            onChange={(e) =>
              setForm({ ...form, effective_date: e.target.value })
            }
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <textarea
              required
              rows={2}
              value={form.terms_summary}
              onChange={(e) =>
                setForm({ ...form, terms_summary: e.target.value })
              }
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1">
              {t("Valid Until (Optional)")}
            </label>
            <input
              type="date"
              value={form.valid_until}
              onChange={(e) =>
                setForm({ ...form, valid_until: e.target.value })
              }
              className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Generate, Issue & Email Letter PDF")}
        </button>
      </form>

      <div className="rounded-3xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto lg:overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5 first:rounded-tl-3xl">{t("Letter No.")}</th>
                <th className="px-5 py-3.5">{t("Member")}</th>
                <th className="px-5 py-3.5">{t("Role & Committee")}</th>
                <th className="px-5 py-3.5">{t("Effective")}</th>
                <th className="px-5 py-3.5">{t("Status")}</th>
                <th className="px-5 py-3.5 text-right last:rounded-tr-3xl">{t("PDF")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {letters.map((l) => (
                <tr key={l.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                    {l.letter_number}
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{l.user?.name}</td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-maroon">{l.role_title}</div>
                    <div className="text-xs text-muted">{l.department}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {new Date(l.effective_date).toLocaleDateString(dateLocale)}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        router.patch(`/admin/appointment-letters/${l.id}/toggle`)
                      }
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase cursor-pointer ${
                        l.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t(l.status)}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <IconActionButton
                        icon={Eye}
                        label={t("Preview PDF")}
                        onClick={() =>
                          setPreviewDoc({
                            title: `${t("Appointment Letters")} — ${l.user?.name || l.letter_number}`,
                            subtitle: `${l.letter_number} • ${l.role_title}`,
                            previewUrl: `/admin/appointment-letters/${l.id}/pdf?preview=1`,
                            downloadUrl: `/admin/appointment-letters/${l.id}/pdf`,
                          })
                        }
                      />
                      <IconActionLink
                        icon={Download}
                        label={t("Download Letter PDF")}
                        href={`/admin/appointment-letters/${l.id}/pdf`}
                        tooltipAlign="right"
                      />
                    </div>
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
