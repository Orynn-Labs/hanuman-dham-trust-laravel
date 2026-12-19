import { FormEvent, useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { CheckCircle2, IdCard, Upload, UserPlus } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { PROGRAMS } from "@/data/programs";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function MembershipApply() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const errors = (props.errors ?? {}) as Record<string, string>;
  const flashSuccess = props.flash?.success;
  const copy = props.siteSettings?.pages_copy?.membership;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;

  const [form, setForm] = useState({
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
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = new FormData();
    Object.entries(form).forEach(([k, v]) => payload.append(k, v));
    if (photo) {
      payload.append("photo", photo);
    }

    router.post("/membership", payload, {
      forceFormData: true,
      onSuccess: () => {
        setForm({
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
        });
        setPhoto(null);
        setPreviewUrl(null);
      },
      onFinish: () => setSubmitting(false),
    });
  };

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

        {flashSuccess && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 flex items-start gap-3 text-emerald-950"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-sm font-medium">{flashSuccess}</div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-sm space-y-8"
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
                  {t("Used on your Ready-Made Member ID Card (max 2MB).")}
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
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Primary Seva Interest")}
                </label>
                <select
                  value={form.seva_interest}
                  onChange={(e) =>
                    setForm({ ...form, seva_interest: e.target.value })
                  }
                  className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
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
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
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
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Phone / WhatsApp *")}
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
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
                  placeholder={t("e.g. B+")}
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
                {t("ID Reference (Aadhaar Last 4 / PAN, Optional)")}
              </label>
              <input
                type="text"
                value={form.id_proof_ref}
                onChange={(e) =>
                  setForm({ ...form, id_proof_ref: e.target.value })
                }
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Residential Address *")}
              </label>
              <textarea
                required
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("City *")}
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("State *")}
                </label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                  {t("Pincode *")}
                </label>
                <input
                  type="text"
                  required
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("How would you like to contribute? (Notes)")}
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={t("Share your availability or seva skills...")}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 text-sm sm:text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="h-5 w-5" />
            {submitting
              ? t("Submitting Application...")
              : t("Submit Membership Application")}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
