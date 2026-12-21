import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { CheckCircle2, RefreshCw, Settings, XCircle } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { IconActionButton } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { MembershipRenewalItem, SharedPageProps } from "@/types/trust";

interface AdminRenewalsProps {
  renewals: MembershipRenewalItem[];
  renewalWindowDays: number;
}

export default function AdminRenewals({
  renewals,
  renewalWindowDays,
}: AdminRenewalsProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [savingSettings, setSavingSettings] = useState(false);

  const settingsCtrl = useValidatedForm({
    initialValues: {
      renewal_window_days: String(renewalWindowDays || 60),
    },
    rules: {
      renewal_window_days: validators.compose(
        validators.required(),
        validators.minNumber(1),
        validators.maxNumber(365)
      ),
    },
    serverErrors,
  });

  const saveSettings = settingsCtrl.handleSubmit((vals) => {
    setSavingSettings(true);
    router.post(
      "/admin/renewals/settings",
      { renewal_window_days: Number(vals.renewal_window_days) },
      {
        preserveScroll: true,
        onFinish: () => setSavingSettings(false),
      }
    );
  });

  return (
    <PortalLayout portal="admin" title="Member Renewals">
      <Head title={t("Member Renewals")} />

      <BaseForm
        title={t("Expiry Warning Window Setting")}
        subtitle={t("Members whose ID card validity expires within this many days see an automatic renewal reminder banner.")}
        icon={Settings}
        onSubmit={saveSettings}
        isDirty={settingsCtrl.isDirty}
        isSubmitting={savingSettings}
        submitLabel={t("Save Setting")}
        validationBanner={settingsCtrl.validationBanner}
      >
        <div className="max-w-xs">
          <FormField
            label={t("Warning Window (Days Before Expiry)")}
            error={settingsCtrl.error("renewal_window_days")}
          >
            <input
              type="number"
              min={1}
              max={365}
              value={settingsCtrl.values.renewal_window_days}
              onChange={(e) =>
                settingsCtrl.setValue("renewal_window_days", e.target.value)
              }
              onBlur={() => settingsCtrl.touch("renewal_window_days")}
              className={settingsCtrl.fieldClass("renewal_window_days")}
            />
          </FormField>
        </div>
      </BaseForm>

      <div className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-primary" />
          {t("Membership Renewal Requests")}
        </h2>

        {renewals.length === 0 ? (
          <div className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-muted">
            {t("No membership renewal requests have been submitted yet.")}
          </div>
        ) : (
          <div className="space-y-3">
            {renewals.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-border bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        r.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t(r.status)}
                    </span>
                    <span className="font-mono text-xs font-bold text-primary">
                      {r.member_profile?.membership_number}
                    </span>
                    <span className="text-xs text-muted">
                      • {r.requested_years} {t("Year(s)")}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {r.user?.name} ({r.user?.email})
                  </h3>
                  <p className="text-xs text-muted">
                    {t("Previous Valid Until:")}{" "}
                    {r.previous_valid_until
                      ? r.previous_valid_until.slice(0, 10)
                      : t("Not set")}
                    {r.extended_valid_until && (
                      <>
                        {" "}
                        • {t("Extended Valid Until:")}{" "}
                        <strong className="text-emerald-700">
                          {r.extended_valid_until.slice(0, 10)}
                        </strong>
                      </>
                    )}
                    {r.transaction_ref && (
                      <>
                        {" "}
                        • {t("Ref:")} {r.transaction_ref}
                      </>
                    )}
                  </p>
                  {r.notes && (
                    <p className="text-xs text-muted/90 italic">{r.notes}</p>
                  )}
                  {r.admin_remarks && (
                    <p className="text-xs text-maroon/80">
                      {t("Remarks:")} {r.admin_remarks}
                    </p>
                  )}
                </div>

                {r.status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <IconActionButton
                      icon={CheckCircle2}
                      label={t("Approve & Extend Validity")}
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      onClick={() =>
                        router.post(`/admin/renewals/${r.id}/approve`, {
                          years: r.requested_years,
                        })
                      }
                    />
                    <IconActionButton
                      icon={XCircle}
                      label={t("Reject Request")}
                      tooltipAlign="right"
                      className="border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      onClick={() =>
                        router.post(`/admin/renewals/${r.id}/reject`, {
                          admin_remarks:
                            "Unable to verify renewal details at this time.",
                        })
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
