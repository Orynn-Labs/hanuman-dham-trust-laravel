import { useEffect, useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Download, Eye, IdCard, Plus, Power, Upload } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PdfViewerModal } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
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
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const issuedProfileId = props.flash?.issued_profile_id;

  const [showAdd, setShowAdd] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewMember, setPreviewMember] = useState<MemberProfileItem | null>(null);

  const formCtrl = useValidatedForm({
    initialValues: INITIAL_FORM,
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      email: validators.compose(validators.required(), validators.email()),
      designation: validators.required(),
      phone: validators.phone(),
      pincode: validators.pincode(),
    },
    fileRules: {
      photo: validators.imageFile(2, false),
    },
    serverErrors,
  });

  useEffect(() => {
    if (!issuedProfileId) return;
    const match = members.find((m) => m.id === issuedProfileId);
    if (match) {
      setPreviewMember(match);
    }
  }, [issuedProfileId, members]);

  const handleAddMember = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);

    const payload = new FormData();
    Object.entries(vals).forEach(([k, v]) => {
      if (v !== "") {
        payload.append(k, String(v));
      }
    });
    if (files.photo) {
      payload.append("photo", files.photo);
    }

    router.post("/admin/members", payload, {
      forceFormData: true,
      onSuccess: () => {
        setShowAdd(false);
        formCtrl.reset(INITIAL_FORM);
        setPreviewUrl(null);
      },
      onFinish: () => setSubmitting(false),
    });
  });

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
        <BaseForm
          className="p-6 sm:p-8 space-y-6"
          title={t("Register Member & Generate Ready-Made ID Card")}
          onSubmit={handleAddMember}
          isDirty={formCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={t("Create Member & Email ID Card")}
          submittingLabel={t("Creating Member & Issuing ID Card...")}
          submitVariant="maroon"
          validationBanner={formCtrl.validationBanner}
        >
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
                    key={formCtrl.resetKey}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      formCtrl.setFile("photo", file);
                      setPreviewUrl(file ? URL.createObjectURL(file) : null);
                    }}
                  />
                </label>
                <p className="mt-1.5 text-[11px] text-muted">
                  {t("Used on Ready-Made Member ID Card (max 2MB).")}
                </p>
                {formCtrl.error("photo") && (
                  <p role="alert" className="text-xs font-medium text-red-600 mt-1">
                    {formCtrl.error("photo")}
                  </p>
                )}
              </div>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t("Membership Category *")} error={formCtrl.error("membership_tier")}>
                <select
                  value={formCtrl.values.membership_tier}
                  onChange={(e) =>
                    formCtrl.setValue("membership_tier", e.target.value)
                  }
                  className={formCtrl.fieldClass("membership_tier")}
                >
                  <option value="Seva Volunteer">{t("Seva Volunteer")}</option>
                  <option value="Annual Member">{t("Annual Member")}</option>
                  <option value="Life Member">{t("Life Member")}</option>
                  <option value="Trustee">{t("Trustee")}</option>
                </select>
              </FormField>
              <FormField label={t("Designation / Role *")} error={formCtrl.error("designation")}>
                <input
                  type="text"
                  placeholder={t("e.g. Seva Member, Coordinator")}
                  value={formCtrl.values.designation}
                  onChange={(e) =>
                    formCtrl.setValue("designation", e.target.value)
                  }
                  onBlur={() => formCtrl.touch("designation")}
                  className={formCtrl.fieldClass("designation")}
                />
              </FormField>
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField label={t("Full Name *")} error={formCtrl.error("name")}>
              <input
                type="text"
                value={formCtrl.values.name}
                onChange={(e) => formCtrl.setValue("name", e.target.value)}
                onBlur={() => formCtrl.touch("name")}
                className={formCtrl.fieldClass("name")}
              />
            </FormField>

            <FormField label={t("Father's / Spouse's Name")} error={formCtrl.error("father_or_spouse_name")}>
              <input
                type="text"
                value={formCtrl.values.father_or_spouse_name}
                onChange={(e) =>
                  formCtrl.setValue("father_or_spouse_name", e.target.value)
                }
                className={formCtrl.fieldClass("father_or_spouse_name")}
              />
            </FormField>

            <FormField label={t("Email Address *")} error={formCtrl.error("email")}>
              <input
                type="email"
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                onBlur={() => formCtrl.touch("email")}
                className={formCtrl.fieldClass("email")}
              />
            </FormField>

            <FormField label={t("Phone / WhatsApp")} error={formCtrl.error("phone")}>
              <input
                type="text"
                value={formCtrl.values.phone}
                onChange={(e) => formCtrl.setValue("phone", e.target.value)}
                onBlur={() => formCtrl.touch("phone")}
                className={formCtrl.fieldClass("phone")}
              />
            </FormField>

            <FormField label={t("Date of Birth")} error={formCtrl.error("date_of_birth")}>
              <input
                type="date"
                value={formCtrl.values.date_of_birth}
                onChange={(e) =>
                  formCtrl.setValue("date_of_birth", e.target.value)
                }
                className={formCtrl.fieldClass("date_of_birth")}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label={t("Gender")} error={formCtrl.error("gender")}>
                <select
                  value={formCtrl.values.gender}
                  onChange={(e) => formCtrl.setValue("gender", e.target.value)}
                  className={formCtrl.fieldClass("gender")}
                >
                  <option value="Male">{t("Male")}</option>
                  <option value="Female">{t("Female")}</option>
                  <option value="Other">{t("Other")}</option>
                </select>
              </FormField>
              <FormField label={t("Blood Group")} error={formCtrl.error("blood_group")}>
                <input
                  type="text"
                  placeholder={t("e.g. O+")}
                  value={formCtrl.values.blood_group}
                  onChange={(e) =>
                    formCtrl.setValue("blood_group", e.target.value)
                  }
                  className={formCtrl.fieldClass("blood_group")}
                />
              </FormField>
            </div>

            <FormField label={t("Occupation")} error={formCtrl.error("occupation")}>
              <input
                type="text"
                value={formCtrl.values.occupation}
                onChange={(e) =>
                  formCtrl.setValue("occupation", e.target.value)
                }
                className={formCtrl.fieldClass("occupation")}
              />
            </FormField>

            <FormField label={t("ID Card Valid Until (Optional)")} error={formCtrl.error("valid_until")}>
              <input
                type="date"
                value={formCtrl.values.valid_until}
                onChange={(e) =>
                  formCtrl.setValue("valid_until", e.target.value)
                }
                className={formCtrl.fieldClass("valid_until")}
              />
            </FormField>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <FormField label={t("Residential Address")} error={formCtrl.error("address")}>
              <textarea
                rows={2}
                value={formCtrl.values.address}
                onChange={(e) => formCtrl.setValue("address", e.target.value)}
                className={formCtrl.fieldClass("address")}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label={t("City")} error={formCtrl.error("city")}>
                <input
                  type="text"
                  value={formCtrl.values.city}
                  onChange={(e) => formCtrl.setValue("city", e.target.value)}
                  className={formCtrl.fieldClass("city")}
                />
              </FormField>
              <FormField label={t("State")} error={formCtrl.error("state")}>
                <input
                  type="text"
                  value={formCtrl.values.state}
                  onChange={(e) => formCtrl.setValue("state", e.target.value)}
                  className={formCtrl.fieldClass("state")}
                />
              </FormField>
              <FormField label={t("Pincode")} error={formCtrl.error("pincode")}>
                <input
                  type="text"
                  value={formCtrl.values.pincode}
                  onChange={(e) => formCtrl.setValue("pincode", e.target.value)}
                  onBlur={() => formCtrl.touch("pincode")}
                  className={formCtrl.fieldClass("pincode")}
                />
              </FormField>
            </div>
          </div>
        </BaseForm>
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
                      ].map((action) =>
                        action.href ? (
                          <IconActionLink
                            key={action.key}
                            icon={action.icon}
                            label={action.label}
                            href={action.href}
                            className={action.className}
                          />
                        ) : (
                          <IconActionButton
                            key={action.key}
                            icon={action.icon}
                            label={action.label}
                            onClick={action.onClick!}
                            className={action.className}
                          />
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PdfViewerModal
        document={
          previewMember
            ? {
                title: `${t("ID Card Preview")} — ${previewMember.user?.name || ""}`,
                subtitle: `${previewMember.membership_number} • ${previewMember.designation}`,
                previewUrl: `/admin/members/${previewMember.id}/id-card/pdf?preview=1`,
                downloadUrl: `/admin/members/${previewMember.id}/id-card/pdf`,
              }
            : null
        }
        onClose={() => setPreviewMember(null)}
      />
    </PortalLayout>
  );
}
