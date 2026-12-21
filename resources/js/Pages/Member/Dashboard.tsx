import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
  AlertTriangle,
  Bell,
  Clock,
  Download,
  Eye,
  FileBadge2,
  HeartHandshake,
  IdCard,
  RefreshCw,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { PdfViewerModal } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { getNoticeCategoryBadgeClass } from "@/data/noticeStyles";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type {
  MemberProfileItem,
  MembershipRenewalItem,
  NoticeItem,
  SharedPageProps,
} from "@/types/trust";

interface MemberDashboardProps {
  profile: MemberProfileItem | null;
  renewalInfo?: {
    window_days: number;
    days_remaining: number | null;
    is_expired: boolean;
    is_expiring_soon: boolean;
    needs_warning: boolean;
    has_pending: boolean;
    latest_renewal: MembershipRenewalItem | null;
  };
  notices: NoticeItem[];
  stats: {
    letters_count: number;
    donations_count: number;
    donations_total: number;
  };
}

export default function MemberDashboard({
  profile,
  renewalInfo,
  notices,
  stats,
}: MemberDashboardProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [showIdPreview, setShowIdPreview] = useState(false);
  const [showRenewForm, setShowRenewForm] = useState(false);
  const [submittingRenewal, setSubmittingRenewal] = useState(false);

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

  const handleRenewalSubmit = renewCtrl.handleSubmit((vals) => {
    setSubmittingRenewal(true);
    router.post(
      "/member/renewal",
      {
        requested_years: Number(vals.requested_years),
        transaction_ref: vals.transaction_ref,
        notes: vals.notes,
      },
      {
        preserveScroll: true,
        onSuccess: () => {
          renewCtrl.reset();
          setShowRenewForm(false);
        },
        onFinish: () => setSubmittingRenewal(false),
      }
    );
  });

  return (
    <PortalLayout portal="member" title="Member Dashboard">
      <Head title={t("Member Dashboard")} />

      <div className="rounded-3xl bg-maroon text-amber-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            {t(profile?.membership_tier || "Trust Member")}
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold text-white">
            {t("Jai Shri Ram")}, {user?.name}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-amber-100/80">
            {t("Membership ID:")}{" "}
            <strong className="font-mono text-amber-200">
              {profile?.membership_number || t("Pending")}
            </strong>{" "}
            • {t("Designation:")} {profile?.designation || t("Seva Member")}
          </p>
        </div>
        {profile?.id_card_status === "issued" && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <IconActionButton
              icon={Eye}
              label={t("Preview Ready-Made ID Card")}
              onClick={() => setShowIdPreview(true)}
              className="border border-amber-300/60 bg-white/10 text-amber-50 hover:bg-white/20"
            />
            <IconActionLink
              icon={Download}
              label={t("Download Ready-Made ID Card")}
              href="/member/id-card/pdf"
              tooltipAlign="right"
              className="bg-amber-500 text-stone-950 hover:bg-amber-400"
            />
          </div>
        )}
      </div>

      {/* Renewal Warning & Self-Service Renewal */}
      {renewalInfo?.needs_warning && profile && (
        <div
          className={`rounded-3xl border p-6 space-y-4 ${
            renewalInfo.is_expired
              ? "border-red-300 bg-red-50/70"
              : "border-amber-300 bg-amber-50/80"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className={`h-5 w-5 shrink-0 mt-0.5 ${
                  renewalInfo.is_expired ? "text-red-600" : "text-amber-700"
                }`}
              />
              <div>
                <h3 className="font-serif text-base font-bold text-maroon">
                  {renewalInfo.is_expired
                    ? t("Membership Expired")
                    : t("Membership Expiring Soon")}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted">
                  {renewalInfo.is_expired
                    ? t("Your membership expired on :date. Submit a renewal request below to extend validity.", {
                        date: profile.valid_until?.slice(0, 10) || "",
                      })
                    : t("Your membership expires in :days day(s) (:date). Request renewal now for uninterrupted ID card validity.", {
                        days: renewalInfo.days_remaining ?? 0,
                        date: profile.valid_until?.slice(0, 10) || "",
                      })}
                </p>
              </div>
            </div>

            {renewalInfo.has_pending ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3.5 py-1.5 text-xs font-bold text-amber-900 shrink-0">
                <Clock className="h-3.5 w-3.5" />
                {t("Renewal Request Pending Review")}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowRenewForm((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t("Renew Membership")}
              </button>
            )}
          </div>

          {showRenewForm && !renewalInfo.has_pending && (
            <BaseForm
              title={t("Request Membership Renewal")}
              icon={RefreshCw}
              onSubmit={handleRenewalSubmit}
              isDirty={renewCtrl.isDirty}
              isSubmitting={submittingRenewal}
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
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/member/id-card"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("ID Card Status")}
            </span>
            <IdCard className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-xl font-bold text-maroon capitalize">
            {t(profile?.id_card_status || "Pending")}
          </div>
          <p className="mt-1 text-xs text-muted">{t("View & print front/back card")}</p>
        </Link>

        <Link
          href="/member/appointment-letters"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("Appointment Letters")}
            </span>
            <FileBadge2 className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-maroon">
            {stats.letters_count}
          </div>
          <p className="mt-1 text-xs text-muted">{t("Official committee letters")}</p>
        </Link>

        <Link
          href="/member/donations"
          className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted">
              {t("Verified Contributions")}
            </span>
            <HeartHandshake className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-primary">
            ₹{stats.donations_total.toLocaleString("en-IN")}
          </div>
          <p className="mt-1 text-xs text-muted">
            {t(":count Section 354(4) receipt(s)", { count: stats.donations_count })}
          </p>
        </Link>
      </div>

      {/* Recent Notices */}
      <div className="rounded-3xl border border-border bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <h3 className="font-serif text-lg font-bold text-maroon">
              {t("Recent Notices")}
            </h3>
          </div>
          <Link
            href="/member/notices"
            className="text-xs font-semibold text-primary hover:underline"
          >
            {t("View all notices →")}
          </Link>
        </div>

        {notices.length === 0 ? (
          <p className="text-sm text-muted">{t("No notices published yet.")}</p>
        ) : (
          <div className="space-y-3">
            {notices.map((n) => (
              <Link
                key={n.id}
                href="/member/notices"
                className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-surface/40 px-4 py-3 hover:border-primary/40"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${getNoticeCategoryBadgeClass(n.category)}`}
                    >
                      {t(n.category)}
                    </span>
                    {!n.is_read && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                        {t("New")}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-semibold text-sm text-maroon">
                    {n.title}
                  </div>
                </div>
                <span className="text-xs text-muted shrink-0">
                  {n.published_at}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <PdfViewerModal
        document={
          showIdPreview && profile
            ? {
                title: `${t("Official Identity Card")} (${profile.membership_number})`,
                subtitle: `${user?.name || ""} • ${profile.designation}`,
                previewUrl: "/member/id-card/pdf?preview=1",
                downloadUrl: "/member/id-card/pdf",
              }
            : null
        }
        onClose={() => setShowIdPreview(false)}
      />
    </PortalLayout>
  );
}
