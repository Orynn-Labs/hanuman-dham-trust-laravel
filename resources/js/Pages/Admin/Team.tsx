import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Trash2, Users } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, TeamMemberItem } from "@/types/trust";

interface AdminTeamProps {
  teamMembers: TeamMemberItem[];
}

export default function AdminTeam({ teamMembers }: AdminTeamProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      name: "",
      name_hi: "",
      designation: "",
      designation_hi: "",
      role_group: "Trustee",
      bio: "",
      bio_hi: "",
      sort_order: "0",
    },
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      designation: validators.required(),
      role_group: validators.required(),
    },
    fileRules: {
      photo: validators.imageFile(2, false),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    Object.entries(vals).forEach(([k, v]) => payload.append(k, String(v)));
    if (files.photo) payload.append("photo", files.photo);

    router.post("/admin/team", payload, {
      forceFormData: true,
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Management Team">
      <Head title={t("Management Team")} />

      <BaseForm
        title={t("Add Management Team Member / Trustee")}
        icon={Users}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Add to Management Team")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={formCtrl.error("name")}>
            <input
              type="text"
              placeholder={t("Full Name *")}
              value={formCtrl.values.name}
              onChange={(e) => formCtrl.setValue("name", e.target.value)}
              onBlur={() => formCtrl.touch("name")}
              className={formCtrl.fieldClass("name")}
            />
          </FormField>
          <FormField error={formCtrl.error("designation")}>
            <input
              type="text"
              placeholder={t("Designation (e.g. Secretary) *")}
              value={formCtrl.values.designation}
              onChange={(e) => formCtrl.setValue("designation", e.target.value)}
              onBlur={() => formCtrl.touch("designation")}
              className={formCtrl.fieldClass("designation")}
            />
          </FormField>
          <FormField error={formCtrl.error("role_group")}>
            <select
              value={formCtrl.values.role_group}
              onChange={(e) => formCtrl.setValue("role_group", e.target.value)}
              className={formCtrl.fieldClass("role_group")}
            >
              <option value="Executive">{t("Executive")}</option>
              <option value="Trustee">{t("Trustee")}</option>
              <option value="Committee">{t("Committee")}</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField className="sm:col-span-2" error={formCtrl.error("bio")}>
            <textarea
              rows={2}
              placeholder={t("Short Bio")}
              value={formCtrl.values.bio}
              onChange={(e) => formCtrl.setValue("bio", e.target.value)}
              className={formCtrl.fieldClass("bio")}
            />
          </FormField>
          <FormField error={formCtrl.error("photo")}>
            <input
              key={formCtrl.resetKey}
              type="file"
              accept="image/*"
              onChange={(e) =>
                formCtrl.setFile("photo", e.target.files?.[0] ?? null)
              }
              className={formCtrl.fieldClass(
                "photo",
                "w-full rounded-xl border bg-white px-3 py-2 text-xs text-foreground self-start focus:outline-none"
              )}
            />
          </FormField>
        </div>

        <HindiFieldsSection>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label={t("Hindi Name")}>
              <input
                type="text"
                placeholder={t("Hindi Name")}
                value={formCtrl.values.name_hi}
                onChange={(e) => formCtrl.setValue("name_hi", e.target.value)}
                className={formCtrl.fieldClass("name_hi")}
              />
            </FormField>
            <FormField label={t("Hindi Designation")}>
              <input
                type="text"
                placeholder={t("Hindi Designation")}
                value={formCtrl.values.designation_hi}
                onChange={(e) => formCtrl.setValue("designation_hi", e.target.value)}
                className={formCtrl.fieldClass("designation_hi")}
              />
            </FormField>
          </div>
          <FormField label={t("Hindi Bio")}>
            <textarea
              rows={2}
              placeholder={t("Hindi Bio")}
              value={formCtrl.values.bio_hi}
              onChange={(e) => formCtrl.setValue("bio_hi", e.target.value)}
              className={formCtrl.fieldClass("bio_hi")}
            />
          </FormField>
        </HindiFieldsSection>
      </BaseForm>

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
