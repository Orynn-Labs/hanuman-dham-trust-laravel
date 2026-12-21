import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { IdCard, Upload, UserPlus } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PROGRAMS } from "@/data/programs";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

const INITIAL_APPLICATION = {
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
  membership_tier: "Seva Volunteer",
  seva_interest: "Annadan & Mangalwar Bhandara Seva",
  id_proof_ref: "",
  notes: "",
};

export default function MembershipApply() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const copy = props.siteSettings?.pages_copy?.membership;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: INITIAL_APPLICATION,
    rules: {
      name: validators.compose(validators.required(), validators.minLength(2)),
      email: validators.compose(validators.required(), validators.email()),
      phone: validators.compose(validators.required(), validators.phone()),
      address: validators.compose(validators.required(), validators.minLength(5)),
      city: validators.required(),
      state: validators.required(),
      pincode: validators.compose(validators.required(), validators.pincode()),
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
    if (files.photo) {
      payload.append("photo", files.photo);
    }

    router.post("/membership", payload, {
      forceFormData: true,
      onSuccess: () => {
        formCtrl.reset(INITIAL_APPLICATION);
        setPreviewUrl(null);
      },
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <AppLayout>
      <Head title={t("Membership Application Form")} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {copy?.kicker || t("Join Hanuman Dham Trust")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
            {copy?.heading || t("Membership Application Form")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            {copy?.subtitle ||
              t("Apply to become an official Member or Seva Volunteer. Once approved by Trust Administration, you receive Member Portal access, a ready-made QR-verified ID Card, and official Notices.")}
          </p>
        </div>

        <BaseForm
          className="p-6 sm:p-10 shadow-sm space-y-8"
          onSubmit={handleSubmit}
          isDirty={formCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={t("Submit Membership Application")}
          submittingLabel={t("Submitting Application...")}
          submitIcon={UserPlus}
          submitClassName="px-8 py-4 text-sm sm:text-base font-bold shadow-md"
          validationBanner={formCtrl.validationBanner}
        >
          {/* Passport Photo + Tier */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-border">
            <div className="md:col-span-4 flex items-center gap-4">
              <div className="h-24 w-20 rounded-xl border-2 border-dashed border-primary/50 bg-surface flex items-center justify-center overflow-hidden shrink-0">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Applicant preview"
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
                  {t("Used on your Ready-Made Member ID Card (max 2MB).")}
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
                  className={formCtrl.fieldClass("membership_tier", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
                >
                  <option value="Seva Volunteer">{t("Seva Volunteer")}</option>
                  <option value="Annual Member">{t("Annual Member")}</option>
                  <option value="Life Member">{t("Life Member")}</option>
                </select>
              </FormField>
              <FormField label={t("Primary Seva Interest")} error={formCtrl.error("seva_interest")}>
                <select
                  value={formCtrl.values.seva_interest}
                  onChange={(e) =>
                    formCtrl.setValue("seva_interest", e.target.value)
                  }
                  className={formCtrl.fieldClass("seva_interest", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
                >
                  {programList.map((p) => (
                    <option key={p.slug} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                  <option value="Trust Administration & Events">
                    {t("Trust Administration & Events")}
                  </option>
                </select>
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
                className={formCtrl.fieldClass("name", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("Father's / Spouse's Name")} error={formCtrl.error("father_or_spouse_name")}>
              <input
                type="text"
                value={formCtrl.values.father_or_spouse_name}
                onChange={(e) =>
                  formCtrl.setValue("father_or_spouse_name", e.target.value)
                }
                className={formCtrl.fieldClass("father_or_spouse_name", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("Email Address *")} error={formCtrl.error("email")}>
              <input
                type="email"
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                onBlur={() => formCtrl.touch("email")}
                className={formCtrl.fieldClass("email", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("Phone / WhatsApp *")} error={formCtrl.error("phone")}>
              <input
                type="text"
                value={formCtrl.values.phone}
                onChange={(e) => formCtrl.setValue("phone", e.target.value)}
                onBlur={() => formCtrl.touch("phone")}
                className={formCtrl.fieldClass("phone", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("Date of Birth")} error={formCtrl.error("date_of_birth")}>
              <input
                type="date"
                value={formCtrl.values.date_of_birth}
                onChange={(e) =>
                  formCtrl.setValue("date_of_birth", e.target.value)
                }
                className={formCtrl.fieldClass("date_of_birth", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label={t("Gender")} error={formCtrl.error("gender")}>
                <select
                  value={formCtrl.values.gender}
                  onChange={(e) => formCtrl.setValue("gender", e.target.value)}
                  className={formCtrl.fieldClass("gender", "w-full rounded-xl border bg-white px-3 py-2.5 text-sm focus:outline-none")}
                >
                  <option value="Male">{t("Male")}</option>
                  <option value="Female">{t("Female")}</option>
                  <option value="Other">{t("Other")}</option>
                </select>
              </FormField>
              <FormField label={t("Blood Group")} error={formCtrl.error("blood_group")}>
                <input
                  type="text"
                  placeholder={t("e.g. B+")}
                  value={formCtrl.values.blood_group}
                  onChange={(e) =>
                    formCtrl.setValue("blood_group", e.target.value)
                  }
                  className={formCtrl.fieldClass("blood_group", "w-full rounded-xl border bg-white px-3 py-2.5 text-sm focus:outline-none")}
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
                className={formCtrl.fieldClass("occupation", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("ID Reference (Aadhaar Last 4 / PAN, Optional)")} error={formCtrl.error("id_proof_ref")}>
              <input
                type="text"
                value={formCtrl.values.id_proof_ref}
                onChange={(e) =>
                  formCtrl.setValue("id_proof_ref", e.target.value)
                }
                className={formCtrl.fieldClass("id_proof_ref", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <FormField label={t("Residential Address *")} error={formCtrl.error("address")}>
              <textarea
                rows={2}
                value={formCtrl.values.address}
                onChange={(e) => formCtrl.setValue("address", e.target.value)}
                onBlur={() => formCtrl.touch("address")}
                className={formCtrl.fieldClass("address", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label={t("City *")} error={formCtrl.error("city")}>
                <input
                  type="text"
                  value={formCtrl.values.city}
                  onChange={(e) => formCtrl.setValue("city", e.target.value)}
                  onBlur={() => formCtrl.touch("city")}
                  className={formCtrl.fieldClass("city", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("State *")} error={formCtrl.error("state")}>
                <input
                  type="text"
                  value={formCtrl.values.state}
                  onChange={(e) => formCtrl.setValue("state", e.target.value)}
                  onBlur={() => formCtrl.touch("state")}
                  className={formCtrl.fieldClass("state", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Pincode *")} error={formCtrl.error("pincode")}>
                <input
                  type="text"
                  value={formCtrl.values.pincode}
                  onChange={(e) => formCtrl.setValue("pincode", e.target.value)}
                  onBlur={() => formCtrl.touch("pincode")}
                  className={formCtrl.fieldClass("pincode", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
                />
              </FormField>
            </div>

            <FormField label={t("How would you like to contribute? (Notes)")} error={formCtrl.error("notes")}>
              <textarea
                rows={3}
                value={formCtrl.values.notes}
                onChange={(e) => formCtrl.setValue("notes", e.target.value)}
                placeholder={t("Share your availability or seva skills...")}
                className={formCtrl.fieldClass("notes", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>
          </div>
        </BaseForm>
      </div>
    </AppLayout>
  );
}
