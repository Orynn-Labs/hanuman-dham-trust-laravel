import { FormEvent, useEffect, useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Download, ExternalLink, Eye, IdCard, Plus, Power, Upload, X } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { MemberProfileItem, SharedPageProps } from "@/types/trust";

interface AdminMembersProps {
  members: MemberProfileItem[];
}

const INITIAL_FORM = {
  name: "",
  father_or_spouse_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "Male",
  blood_group: "",
  occupation: "",
  address: "",
  city: "Bareilly",
  state: "Uttar Pradesh",
  pincode: "243001",
  membership_tier: "Life Member",
  designation: "Seva Member",
  valid_until: "",
};

export default function AdminMembers({ members }: AdminMembersProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const errors = (props.errors ?? {}) as Record<string, string>;
  const issuedProfileId = props.flash?.issued_profile_id;

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewMember, setPreviewMember] = useState<MemberProfileItem | null>(null);

  useEffect(() => {
    if (!issuedProfileId) return;
    const match = members.find((m) => m.id === issuedProfileId);
    if (match) {
      setPreviewMember(match);
    }
  }, [issuedProfileId, members]);

  const handleAddMember = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== "") {
        payload.append(k, v);
      }
    });
    if (photo) {
      payload.append("photo", photo);
    }

    router.post("/admin/members", payload, {
      forceFormData: true,
      onSuccess: () => {
        setShowAdd(false);
        setForm(INITIAL_FORM);
        setPhoto(null);
        setPreviewUrl(null);
      },
      onFinish: () => setSubmitting(false),
    });
  };

  const issueCard = (profile: MemberProfileItem) => {
    router.post(`/admin/members/${profile.id}/issue-id-card`, {
      designation: profile.designation,
    });
  };

  const toggleStatus = (profile: MemberProfileItem) => {
    router.patch(`/admin/members/${profile.id}/status`);
  };

  return (
    <PortalLayout portal="admin" title="Members & Ready-Made ID Cards">
      <Head title={t("Members & ID Cards")} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t("Issue ready-made QR-verified ID cards, add members directly, or download PDFs.")}
        </p>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t("Add Member & Issue ID Card")}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddMember}
          className="rounded-3xl border border-border bg-white p-6 sm:p-8 space-y-6 shadow-xs"
        >
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("Register Member & Generate Ready-Made ID Card")}
          </h2>

          {/* Top Row: ID Photo Preview + Category & Designation */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-border">
            <div className="md:col-span-4 flex items-center gap-4">
              <div className="h-24 w-20 rounded-xl border-2 border-dashed border-primary/50 bg-surface flex items-center justify-center overflow-hidden shrink-0">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Member photo preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <IdCard className="h-8 w-8 text-primary/60" />
                )}
              </div>
              <div>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-border px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {t("Upload ID Photo")}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setPhoto(file);
                      setPreviewUrl(file ? URL.createObjectURL(file) : null);
                    }}
                  />
                </label>
                <p className="mt-1.5 text-[11px] text-muted">
                  {t("Used on Ready-Made Member ID Card (max 2MB).")}
                </p>
                {errors.photo && (
                  <p className="text-xs text-red-600 mt-1">{errors.photo}</p>
                )}
              </div>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Membership Category *")}
                </label>
                <select
                  value={form.membership_tier}
                  onChange={(e) =>
                    setForm({ ...form, membership_tier: e.target.value })
                  }
                  className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="Seva Volunteer">{t("Seva Volunteer")}</option>
                  <option value="Annual Member">{t("Annual Member")}</option>
                  <option value="Life Member">{t("Life Member")}</option>
                  <option value="Trustee">{t("Trustee")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Designation / Role *")}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t("e.g. Seva Member, Coordinator")}
                  value={form.designation}
                  onChange={(e) =>
                    setForm({ ...form, designation: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
                {errors.designation && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.designation}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Full Name *")}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {errors.name && (
                <p className="text-xs text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Father's / Spouse's Name")}
              </label>
              <input
                type="text"
                value={form.father_or_spouse_name}
                onChange={(e) =>
                  setForm({ ...form, father_or_spouse_name: e.target.value })
                }
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Email Address *")}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Phone / WhatsApp")}
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Date of Birth")}
              </label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) =>
                  setForm({ ...form, date_of_birth: e.target.value })
                }
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {errors.date_of_birth && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.date_of_birth}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Gender")}
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="Male">{t("Male")}</option>
                  <option value="Female">{t("Female")}</option>
                  <option value="Other">{t("Other")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Blood Group")}
                </label>
                <input
                  type="text"
                  placeholder={t("e.g. O+")}
                  value={form.blood_group}
                  onChange={(e) =>
                    setForm({ ...form, blood_group: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Occupation")}
              </label>
              <input
                type="text"
                value={form.occupation}
                onChange={(e) =>
                  setForm({ ...form, occupation: e.target.value })
                }
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("ID Card Valid Until (Optional)")}
              </label>
              <input
                type="date"
                value={form.valid_until}
                onChange={(e) =>
                  setForm({ ...form, valid_until: e.target.value })
                }
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Residential Address")}
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("City")}
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("State")}
                </label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Pincode")}
                </label>
                <input
                  type="text"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-maroon px-6 py-3 text-xs font-semibold text-white hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? t("Creating Member & Issuing ID Card...")
              : t("Create Member & Email ID Card")}
          </button>
        </form>
      )}

      <div className="rounded-3xl border border-border bg-white shadow-xs">
        <div className="overflow-x-auto lg:overflow-visible">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
              <tr>
                <th className="px-5 py-3.5 first:rounded-tl-3xl">{t("Member")}</th>
                <th className="px-5 py-3.5">{t("ID Number")}</th>
                <th className="px-5 py-3.5">{t("Designation")}</th>
                <th className="px-5 py-3.5">{t("ID Card")}</th>
                <th className="px-5 py-3.5">{t("Account")}</th>
                <th className="px-5 py-3.5 text-right last:rounded-tr-3xl">{t("Actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={m.photo_path || "/images/trust-logo.jpg"}
                        alt={m.user?.name}
                        className="h-10 w-10 rounded-xl object-cover border border-border"
                      />
                      <div>
                        <div className="font-semibold text-maroon">{m.user?.name}</div>
                        <div className="text-xs text-muted">{m.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-maroon">
                    {m.membership_number}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div className="font-semibold">{m.designation}</div>
                    <div className="text-muted">{t(m.membership_tier)}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        m.id_card_status === "issued"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t(m.id_card_status)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        m.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t(m.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {[
                        {
                          key: "issue",
                          label:
                            m.id_card_status === "issued"
                              ? t("Re-Issue & Email ID Card")
                              : t("Issue ID Card"),
                          icon: IdCard,
                          className:
                            "bg-primary text-white hover:bg-primary-hover",
                          onClick: () => issueCard(m),
                        },
                        {
                          key: "preview",
                          label: t("Preview ID Card"),
                          icon: Eye,
                          className:
                            "border border-border bg-surface text-maroon hover:bg-surface-strong",
                          onClick: () => setPreviewMember(m),
                        },
                        {
                          key: "download",
                          label: t("Download ID Card PDF"),
                          icon: Download,
                          className:
                            "bg-maroon text-white hover:bg-primary",
                          href: `/admin/members/${m.id}/id-card/pdf`,
                        },
                        {
                          key: "status",
                          label:
                            m.status === "active"
                              ? t("Suspend Member Account")
                              : t("Activate Member Account"),
                          icon: Power,
                          className:
                            "border border-border bg-white text-maroon hover:bg-surface",
                          onClick: () => toggleStatus(m),
                        },
                      ].map((action) => {
                        const Icon = action.icon;
                        const tooltip = (
                          <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-lg bg-maroon px-2.5 py-1 text-[11px] font-medium text-amber-50 shadow-md opacity-0 transition-opacity duration-150 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100 z-30">
                            {action.label}
                          </span>
                        );
                        const baseClasses = `group/btn relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${action.className}`;

                        if (action.href) {
                          return (
                            <a
                              key={action.key}
                              href={action.href}
                              aria-label={action.label}
                              title={action.label}
                              className={baseClasses}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                              {tooltip}
                            </a>
                          );
                        }

                        return (
                          <button
                            key={action.key}
                            type="button"
                            onClick={action.onClick}
                            aria-label={action.label}
                            title={action.label}
                            className={baseClasses}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            {tooltip}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ID Card Preview Modal */}
      {previewMember && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewMember(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-border bg-white overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-maroon text-amber-50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-white">
                  {t("ID Card Preview")} — {previewMember.user?.name}
                </h3>
                <p className="text-xs font-mono text-amber-200">
                  {previewMember.membership_number} • {previewMember.designation}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/admin/members/${previewMember.id}/id-card/pdf?preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t("Open in New Tab")}
                </a>
                <a
                  href={`/admin/members/${previewMember.id}/id-card/pdf`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t("Download PDF")}
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewMember(null)}
                  aria-label={t("Close preview")}
                  className="rounded-full p-1.5 text-amber-200 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-stone-100 min-h-[540px]">
              <iframe
                src={`/admin/members/${previewMember.id}/id-card/pdf?preview=1`}
                title={`ID Card Preview ${previewMember.membership_number}`}
                className="w-full h-[560px] border-0"
              />
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
