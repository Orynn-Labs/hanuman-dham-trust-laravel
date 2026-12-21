import { Head, Link } from "@inertiajs/react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface VerifyMemberProps {
  membershipNumber: string;
  found: boolean;
  member: {
    name: string;
    membership_number: string;
    membership_tier: string;
    designation: string;
    city?: string | null;
    status: string;
    id_card_status: string;
    valid_from?: string | null;
    valid_until?: string | null;
    is_expired?: boolean;
  } | null;
}

export default function VerifyMember({
  membershipNumber,
  found,
  member,
}: VerifyMemberProps) {
  const { t } = useTranslation();
  const isValid =
    found &&
    member?.status === "active" &&
    member?.id_card_status === "issued" &&
    !member?.is_expired;

  return (
    <AppLayout>
      <Head title={`${t("Verify Member")} ${membershipNumber}`} />

      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm text-center space-y-5">
          {isValid && member ? (
            <>
              <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
                {t("Verified Active Member")}
              </span>
              <h1 className="font-serif text-2xl font-bold text-maroon">
                {member.name}
              </h1>
              <p className="text-sm font-semibold text-primary">
                {member.designation} • {t(member.membership_tier)}
              </p>
              <dl className="text-left rounded-2xl bg-surface/70 border border-border p-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <dt className="text-muted">{t("Membership ID")}</dt>
                  <dd className="font-mono font-bold text-maroon">{member.membership_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">{t("City")}</dt>
                  <dd className="font-medium">{member.city || "Bareilly"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">{t("Valid Until")}</dt>
                  <dd className="font-medium">{member.valid_until || t("Lifetime")}</dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <ShieldAlert className="h-14 w-14 text-amber-600 mx-auto" />
              <h1 className="font-serif text-2xl font-bold text-maroon">
                {member?.is_expired
                  ? t("ID Card Expired")
                  : t("ID Card Not Active or Not Found")}
              </h1>
              <p className="text-sm text-muted">
                {member?.is_expired
                  ? t("This membership card expired on :date and requires renewal.", { date: member.valid_until || "" })
                  : <> {t("No active issued membership ID matched")} <strong>{membershipNumber}</strong>.</>}
              </p>
            </>
          )}
          <Link
            href="/"
            className="inline-block rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-white"
          >
            {t("Return to Home")}
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
