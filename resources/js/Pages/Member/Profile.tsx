import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Save } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { MemberProfileItem, SharedPageProps } from "@/types/trust";

interface MemberProfileProps {
  profile: MemberProfileItem | null;
}

export default function MemberProfile({ profile }: MemberProfileProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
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
    },
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      phone: validators.phone(),
      pincode: validators.pincode(),
      password: validators.minLength(8),
    },
    fileRules: {
      photo: validators.imageFile(2, false),
    },
    validate: (vals, _files, translate) => {
      const extra: Record<string, string> = {};
      if (vals.password && vals.password_confirmation !== vals.password) {
        extra.password_confirmation = translate("Passwords do not match.");
      }
      return extra;
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);

    const payload = new FormData();
    payload.append("_method", "PUT");
    Object.entries(vals).forEach(([k, v]) => {
      if (v !== "") payload.append(k, String(v));
    });
    if (files.photo) payload.append("photo", files.photo);

    router.post("/member/profile", payload, {
      forceFormData: true,
      onSuccess: () =>
        formCtrl.rebase({
          ...vals,
          password: "",
          password_confirmation: "",
        }),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="member" title="My Profile">
      <Head title={t("Member Profile")} />

      <BaseForm
        className="p-6 sm:p-8 space-y-6 max-w-3xl"
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Save Profile")}
        submittingLabel={t("Saving...")}
        submitIcon={Save}
        validationBanner={formCtrl.validationBanner}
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
                key={formCtrl.resetKey}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  formCtrl.setFile("photo", e.target.files?.[0] ?? null)
                }
              />
            </label>
            <p className="text-[11px] text-muted mt-1">
              {t("Membership ID:")} {profile?.membership_number || t("Pending")}
            </p>
            {formCtrl.error("photo") && (
              <p role="alert" className="text-xs font-medium text-red-600 mt-1">
                {formCtrl.error("photo")}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label={t("Full Name")} required error={formCtrl.error("name")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="text"
              value={formCtrl.values.name}
              onChange={(e) => formCtrl.setValue("name", e.target.value)}
              onBlur={() => formCtrl.touch("name")}
              className={formCtrl.fieldClass("name")}
            />
          </FormField>
          <FormField label={t("Phone")} error={formCtrl.error("phone")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="text"
              value={formCtrl.values.phone}
              onChange={(e) => formCtrl.setValue("phone", e.target.value)}
              onBlur={() => formCtrl.touch("phone")}
              className={formCtrl.fieldClass("phone")}
            />
          </FormField>
          <FormField label={t("Occupation")} error={formCtrl.error("occupation")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="text"
              value={formCtrl.values.occupation}
              onChange={(e) =>
                formCtrl.setValue("occupation", e.target.value)
              }
              className={formCtrl.fieldClass("occupation")}
            />
          </FormField>
          <FormField label={t("Blood Group")} error={formCtrl.error("blood_group")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="text"
              value={formCtrl.values.blood_group}
              onChange={(e) =>
                formCtrl.setValue("blood_group", e.target.value)
              }
              className={formCtrl.fieldClass("blood_group")}
            />
          </FormField>
        </div>

        <FormField label={t("Address")} error={formCtrl.error("address")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
          <textarea
            rows={2}
            value={formCtrl.values.address}
            onChange={(e) => formCtrl.setValue("address", e.target.value)}
            className={formCtrl.fieldClass("address")}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={formCtrl.error("city")}>
            <input
              type="text"
              placeholder={t("City")}
              value={formCtrl.values.city}
              onChange={(e) => formCtrl.setValue("city", e.target.value)}
              className={formCtrl.fieldClass("city")}
            />
          </FormField>
          <FormField error={formCtrl.error("state")}>
            <input
              type="text"
              placeholder={t("State")}
              value={formCtrl.values.state}
              onChange={(e) => formCtrl.setValue("state", e.target.value)}
              className={formCtrl.fieldClass("state")}
            />
          </FormField>
          <FormField error={formCtrl.error("pincode")}>
            <input
              type="text"
              placeholder={t("Pincode")}
              value={formCtrl.values.pincode}
              onChange={(e) => formCtrl.setValue("pincode", e.target.value)}
              onBlur={() => formCtrl.touch("pincode")}
              className={formCtrl.fieldClass("pincode")}
            />
          </FormField>
        </div>

        <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label={t("New Password (Optional)")} error={formCtrl.error("password")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="password"
              value={formCtrl.values.password}
              onChange={(e) => formCtrl.setValue("password", e.target.value)}
              onBlur={() => formCtrl.touch("password")}
              className={formCtrl.fieldClass("password")}
            />
          </FormField>
          <FormField label={t("Confirm Password")} error={formCtrl.error("password_confirmation")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
            <input
              type="password"
              value={formCtrl.values.password_confirmation}
              onChange={(e) =>
                formCtrl.setValue("password_confirmation", e.target.value)
              }
              onBlur={() => formCtrl.touch("password_confirmation")}
              className={formCtrl.fieldClass("password_confirmation")}
            />
          </FormField>
        </div>
      </BaseForm>
    </PortalLayout>
  );
}
