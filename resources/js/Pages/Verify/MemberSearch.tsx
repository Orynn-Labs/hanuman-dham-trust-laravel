import { FormEvent, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
  Calendar,
  CheckCircle2,
  IdCard,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface MemberSearchProps {
  searched: boolean;
  found: boolean;
  filters: {
    membership_number: string;
    date_of_birth: string;
  };
  member: {
    name: string;
    membership_number: string;
    membership_tier: string;
    designation: string;
    city?: string | null;
    state?: string | null;
    photo_path?: string | null;
    status: string;
    id_card_status: string;
    valid_from?: string | null;
    valid_until?: string | null;
  } | null;
}

export default function MemberSearch({
  searched,
  found,
  filters,
  member,
}: MemberSearchProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const errors = (props.errors ?? {}) as Record<string, string>;
  const copy = props.siteSettings?.pages_copy?.verification;

  const [membershipNumber, setMembershipNumber] = useState(
    filters.membership_number || ""
  );
  const [dateOfBirth, setDateOfBirth] = useState(filters.date_of_birth || "");
  const [submitting, setSubmitting] = useState(false);

  const isActiveValid =
    found &&
    member?.status === "active" &&
    member?.id_card_status === "issued";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    router.post(
      "/member-verification",
      {
        membership_number: membershipNumber,
        date_of_birth: dateOfBirth,
      },
      {
        preserveScroll: true,
        onFinish: () => setSubmitting(false),
      }
    );
  };

  const handleReset = () => {
    setMembershipNumber("");
    setDateOfBirth("");
    router.get("/member-verification");
  };

  return (
    <AppLayout>
      <Head title={t("Member Verification")} />

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Centered Verification Card matching reference layout & Hanuman Dham Trust theme */}
        <div className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-sm">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-1.5 text-sm font-bold tracking-wide text-amber-100 shadow-xs border border-amber-500/40">
              <ShieldCheck className="h-4 w-4 text-amber-400" aria-hidden="true" />
              {copy?.heading || t("Member Verification")}
            </span>
            <p className="mt-3 text-sm text-muted">
              {copy?.subtitle ||
                t("Verify an official Shri Rameshwar Hanuman Dham Mandir Trust Member ID Card using the Membership ID Number and Date of Birth.")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="membership_number"
                className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2"
              >
                {t("ID Card Number *")}
              </label>
              <div className="relative">
                <IdCard
                  className="h-4 w-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="membership_number"
                  type="text"
                  required
                  value={membershipNumber}
                  onChange={(e) => setMembershipNumber(e.target.value)}
                  placeholder={t("Enter ID Card Number (e.g. HDT-MEM-2026-0001)")}
                  className="w-full rounded-xl border border-border bg-surface/30 pl-10 pr-4 py-3 text-sm font-medium text-foreground placeholder:text-muted/70 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              {errors.membership_number && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.membership_number}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="date_of_birth"
                className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2"
              >
                {t("Date of Birth *")}
              </label>
              <div className="relative">
                <Calendar
                  className="h-4 w-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="date_of_birth"
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface/30 pl-10 pr-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              {errors.date_of_birth && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.date_of_birth}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t("Verifying...") : t("Submit")}
              </button>
              {searched && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-5 py-3 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("Reset")}
                </button>
              )}
            </div>
          </form>

          {/* Verification Result */}
          {searched && (
            <div className="mt-8 pt-7 border-t border-border">
              {isActiveValid && member ? (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={member.photo_path || "/images/trust-logo.jpg"}
                        alt={member.name}
                        className="h-16 w-14 rounded-xl object-cover border-2 border-emerald-600 shrink-0"
                      />
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold uppercase text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          {t("Verified Active Member")}
                        </span>
                        <h2 className="mt-1 font-serif text-xl font-bold text-maroon">
                          {member.name}
                        </h2>
                        <p className="text-xs font-semibold text-primary">
                          {member.designation} • {t(member.membership_tier)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-white border border-emerald-200 p-4 text-xs">
                    <div>
                      <dt className="text-muted font-semibold">{t("Membership ID")}</dt>
                      <dd className="font-mono font-bold text-maroon mt-0.5">
                        {member.membership_number}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted font-semibold">{t("City / State")}</dt>
                      <dd className="font-medium text-foreground mt-0.5">
                        {[member.city, member.state].filter(Boolean).join(", ") || "Bareilly, U.P."}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted font-semibold">{t("Valid From")}</dt>
                      <dd className="font-medium text-foreground mt-0.5">
                        {member.valid_from || t("Active")}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted font-semibold">{t("Valid Until")}</dt>
                      <dd className="font-medium text-foreground mt-0.5">
                        {member.valid_until || t("Lifetime")}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-2">
                  <ShieldAlert className="h-10 w-10 text-amber-600 mx-auto" />
                  <h2 className="font-serif text-lg font-bold text-maroon">
                    {found
                      ? t("Member ID Card Is Inactive or Pending")
                      : t("No Matching Member Found")}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
                    {found
                      ? t("This member record exists, but the ID card is currently inactive or not yet issued.")
                      : t("Please double-check the ID Card Number and Date of Birth and try again.")}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <span>{t("Need to apply for Trust membership?")}</span>
            <Link
              href="/membership"
              className="font-semibold text-primary hover:underline"
            >
              {t("Open Membership Application Form →")}
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
