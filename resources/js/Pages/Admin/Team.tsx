import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Trash2, Users } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { TeamMemberItem } from "@/types/trust";

interface AdminTeamProps {
  teamMembers: TeamMemberItem[];
}

export default function AdminTeam({ teamMembers }: AdminTeamProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: "",
    designation: "",
    role_group: "Trustee",
    bio: "",
    sort_order: "0",
  });
  const [photo, setPhoto] = useState<File | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => payload.append(k, v));
    if (photo) payload.append("photo", photo);

    router.post("/admin/team", payload, {
      forceFormData: true,
      onSuccess: () => {
        setForm({
          name: "",
          designation: "",
          role_group: "Trustee",
          bio: "",
          sort_order: "0",
        });
        setPhoto(null);
      },
    });
  };

  return (
    <PortalLayout portal="admin" title="Management Team">
      <Head title={t("Management Team")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Add Management Team Member / Trustee")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Full Name *")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("Designation (e.g. Secretary) *")}
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <select
            value={form.role_group}
            onChange={(e) => setForm({ ...form, role_group: e.target.value })}
            className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="Executive">{t("Executive")}</option>
            <option value="Trustee">{t("Trustee")}</option>
            <option value="Committee">{t("Committee")}</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <textarea
            rows={2}
            placeholder={t("Short Bio")}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            className="rounded-xl border border-border px-3 py-2 text-xs self-start"
          />
        </div>

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Add to Management Team")}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-border bg-white p-5 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <img
                src={m.photo_path || "/images/trust-logo.jpg"}
                alt={m.name}
                className="h-12 w-12 rounded-xl object-cover shrink-0"
              />
              <div>
                <div className="font-serif font-bold text-maroon">{m.name}</div>
                <div className="text-xs font-semibold text-primary">
                  {m.designation}
                </div>
                <div className="text-xs text-muted mt-1">{m.bio}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.delete(`/admin/team/${m.id}`)}
              className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
