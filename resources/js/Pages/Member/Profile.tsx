import { FormEvent, useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Save } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { MemberProfileItem, SharedPageProps } from "@/types/trust";

interface MemberProfileProps {
  profile: MemberProfileItem | null;
}

export default function MemberProfile({ profile }: MemberProfileProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const errors = (props.errors ?? {}) as Record<string, string>;

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    occupation: profile?.occupation || "",
    blood_group: profile?.blood_group || "",
    address: profile?.address || "",
    city: profile?.city || "",
    state: profile?.state || "",
    pincode: profile?.pincode || "",
    password: "",
    password_confirmation: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = new FormData();
    payload.append("_method", "PUT");
    Object.entries(form).forEach(([k, v]) => {
      if (v !== "") payload.append(k, v);
    });
    if (photo) payload.append("photo", photo);

    router.post("/member/profile", payload, {
      forceFormData: true,
      onFinish: () => setSubmitting(false),
    });
  };

  return (
    <PortalLayout portal="member" title="My Profile">
      <Head title={t("Member Profile")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-xs space-y-6 max-w-3xl"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-border">
          <img
            src={profile?.photo_path || "/images/trust-logo.jpg"}
            alt={user?.name}
            className="h-16 w-16 rounded-2xl object-cover border border-border"
          />
          <div>
            <label className="inline-block rounded-full bg-surface border border-border px-4 py-1.5 text-xs font-semibold text-maroon cursor-pointer hover:bg-surface-strong">
              {t("Change ID Photo")}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              />
            </label>
            <p className="text-[11px] text-muted mt-1">
              {t("Membership ID:")} {profile?.membership_number || t("Pending")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("Full Name")}
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("Phone")}
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("Occupation")}
            </label>
            <input
              type="text"
              value={form.occupation}
              onChange={(e) => setForm({ ...form, occupation: e.target.value })}
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("Blood Group")}
            </label>
            <input
              type="text"
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-maroon mb-1">
            {t("Address")}
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder={t("City")}
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("State")}
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("Pincode")}
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("New Password (Optional)")}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-maroon mb-1">
              {t("Confirm Password")}
            </label>
            <input
              type="password"
              value={form.password_confirmation}
              onChange={(e) =>
                setForm({ ...form, password_confirmation: e.target.value })
              }
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary-hover cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {submitting ? t("Saving...") : t("Save Profile")}
        </button>
      </form>
    </PortalLayout>
  );
}
