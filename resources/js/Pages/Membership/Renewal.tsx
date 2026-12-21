import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { MembershipRenewalItem, SharedPageProps } from "@/types/trust";

interface MembershipRenewalPageProps {
  searched: boolean;
  found: boolean;
  windowDays: number;
  filters: {
    membership_number: string;
    date_of_birth: string;
  };
  member: {
    name: string;
    membership_number: string;
    membership_tier: string;
    designation: string;
    status: string;
    valid_from?: string | null;
    valid_until?: string | null;
    is_expired: boolean;
  } | null;
  latestRenewal: MembershipRenewalItem | null;
}

export default function MembershipRenewalPage({
  searched,
  found,
  filters,
  member,
  latestRenewal,
}: MembershipRenewalPageProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [lookingUp, setLookingUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const lookupCtrl = useValidatedForm({
    initialValues: {
      membership_number: filters.membership_number || "",
      date_of_birth: filters.date_of_birth || "",
    },
    rules: {
      membership_number: validators.compose(
        validators.required(),
        validators.minLength(4)
      ),
      date_of_birth: validators.required(),
    },
    serverErrors,
  });

  const renewCtrl = useValidatedForm({
    initialValues: {
      requested_years: "",
      transaction_ref: "",
      notes: "",
    },
    rules: {
      requested_years: validators.compose(
        validators.required(),
        validators.minNumber(1),
        validators.maxNumber(10)
      ),
    },
    serverErrors,
  });

  const handleLookup = lookupCtrl.handleSubmit((vals) => {
    setLookingUp(true);
    router.post(
      "/user-renewal",
      {
        action: "lookup",
        membership_number: vals.membership_number,
        date_of_birth: vals.date_of_birth,
      },
      {
        preserveScroll: true,
        onFinish: () => setLookingUp(false),
      }
    );
  });

  const handleRenewSubmit = renewCtrl.handleSubmit((vals) => {
    if (!member) return;
    setSubmitting(true);
    router.post(
      "/user-renewal",
      {
        action: "submit",
        membership_number: member.membership_number,
        date_of_birth: filters.date_of_birth,
        requested_years: Number(vals.requested_years),
        transaction_ref: vals.transaction_ref,
        notes: vals.notes,
      },
      {
        preserveScroll: true,
        onSuccess: () => renewCtrl.reset(),
        onFinish: () => setSubmitting(false),
      }
    );
  });

  return (
    <AppLayout>
      <Head title={t("Membership Renewal")} />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {t("Self-Service Member Renewal")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
            {t("Membership Renewal")}
          </h1>
          <p className="mt-3 text-base text-muted leading-relaxed">
            {t("Look up your membership using your Membership ID and Date of Birth to check validity or submit a renewal request. Signed-in members can also renew directly from the Member Portal.")}
          </p>
        </div>

        <BaseForm
          title={t("Verify Membership for Renewal")}
          icon={RefreshCw}
          onSubmit={handleLookup}
          isDirty={lookupCtrl.isDirty}
          isSubmitting={lookingUp}
          submitLabel={t("Check Eligibility")}
          validationBanner={lookupCtrl.validationBanner}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label={t("Membership ID Number *")}
              error={lookupCtrl.error("membership_number")}
            >
              <input
                type="text"
                placeholder="HDT-MEM-2026-0001"
                value={lookupCtrl.values.membership_number}
                onChange={(e) =>
                  lookupCtrl.setValue("membership_number", e.target.value)
                }
                onBlur={() => lookupCtrl.touch("membership_number")}
                className={lookupCtrl.fieldClass("membership_number")}
              />
            </FormField>
            <FormField
              label={t("Date of Birth *")}
              error={lookupCtrl.error("date_of_birth")}
            >
              <input
                type="date"
                value={lookupCtrl.values.date_of_birth}
                onChange={(e) =>
                  lookupCtrl.setValue("date_of_birth", e.target.value)
                }
                onBlur={() => lookupCtrl.touch("date_of_birth")}
                className={lookupCtrl.fieldClass("date_of_birth")}
              />
            </FormField>
          </div>
        </BaseForm>

        {searched && !found && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-base font-bold text-red-900">
                {t("Membership record not found")}
              </h2>
              <p className="mt-1 text-sm text-red-800">
                {t("No member matched that Membership ID and Date of Birth combination.")}
              </p>
            </div>
          </div>
        )}

        {found && member && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-white p-6 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono font-bold text-primary">
                    {member.membership_number}
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-maroon">
                    {member.name}
                  </h2>
                  <p className="text-xs text-muted">
                    {member.membership_tier} • {member.designation}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                    member.is_expired
                      ? "bg-red-100 text-red-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {member.is_expired ? t("Expired") : t("Active")}
                </span>
              </div>
              <div className="pt-2 border-t border-border/60 text-sm text-maroon">
                {t("Current Valid Until:")}{" "}
                <strong>{member.valid_until || t("Not set")}</strong>
              </div>
            </div>

            {latestRenewal?.status === "pending" ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3">
                <Clock className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-base font-bold text-amber-950">
                    {t("Renewal Request Pending Review")}
                  </h3>
                  <p className="mt-1 text-sm text-amber-900">
                    {t("A renewal request for :years year(s) is already awaiting Trust Admin approval.", {
                      years: latestRenewal.requested_years,
                    })}
                  </p>
                </div>
              </div>
            ) : (
              <BaseForm
                title={t("Submit Renewal Request")}
                icon={CheckCircle2}
                onSubmit={handleRenewSubmit}
                isDirty={renewCtrl.isDirty}
                isSubmitting={submitting}
                submitLabel={t("Submit Renewal Request")}
                validationBanner={renewCtrl.validationBanner}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label={t("Renewal Duration (Years)")}
                    error={renewCtrl.error("requested_years")}
                  >
                    <select
                      value={renewCtrl.values.requested_years}
                      onChange={(e) =>
                        renewCtrl.setValue("requested_years", e.target.value)
                      }
                      onBlur={() => renewCtrl.touch("requested_years")}
                      className={renewCtrl.fieldClass("requested_years")}
                    >
                      <option value="">{t("Select Renewal Duration *")}</option>
                      <option value="1">1 {t("Year")}</option>
                      <option value="2">2 {t("Year(s)")}</option>
                      <option value="5">5 {t("Year(s)")}</option>
                    </select>
                  </FormField>
                  <FormField
                    label={t("Contribution / UPI Reference (Optional)")}
                    error={renewCtrl.error("transaction_ref")}
                  >
                    <input
                      type="text"
                      placeholder={t("UTR / Receipt Ref")}
                      value={renewCtrl.values.transaction_ref}
                      onChange={(e) =>
                        renewCtrl.setValue("transaction_ref", e.target.value)
                      }
                      className={renewCtrl.fieldClass("transaction_ref")}
                    />
                  </FormField>
                </div>
                <FormField error={renewCtrl.error("notes")}>
                  <textarea
                    rows={2}
                    placeholder={t("Additional notes (Optional)")}
                    value={renewCtrl.values.notes}
                    onChange={(e) => renewCtrl.setValue("notes", e.target.value)}
                    className={renewCtrl.fieldClass("notes")}
                  />
                </FormField>
              </BaseForm>
            )}

            <div className="text-center text-xs text-muted">
              <Link href="/member/login" className="text-primary font-semibold hover:underline">
                {t("Sign in to Member Portal →")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
