import { Head, Link, usePage } from "@inertiajs/react";
import { ShieldCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { LegalPolicyEntry, SharedPageProps } from "@/types/trust";

interface LegalPolicyPageProps {
  policyKey:
    | "terms_and_conditions"
    | "privacy_policy"
    | "refund_policy"
    | "disclaimer";
  policy: LegalPolicyEntry;
}

const POLICY_NAV = [
  { key: "terms_and_conditions", href: "/terms-and-conditions", label: "Terms & Conditions" },
  { key: "privacy_policy", href: "/privacy-policy", label: "Privacy Policy" },
  { key: "refund_policy", href: "/refund-policy", label: "Refund Policy" },
  { key: "disclaimer", href: "/disclaimer", label: "Disclaimer" },
] as const;

export default function LegalPolicyPage({
  policyKey,
  policy,
}: LegalPolicyPageProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const identity = props.siteSettings?.trust_identity;

  const displayTitle =
    locale === "hi" && policy.title_hi ? policy.title_hi : t(policy.title);
  const rawContent =
    locale === "hi" && policy.content_hi ? policy.content_hi : policy.content;
  const paragraphs = rawContent
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <AppLayout>
      <Head title={displayTitle} />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary">
            <ShieldCheck className="h-4 w-4" />
            {t("Statutory & Payment Compliance")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
            {displayTitle}
          </h1>
          {policy.last_updated && (
            <p className="mt-2 text-xs font-semibold text-muted">
              {t("Last Updated:")} {policy.last_updated}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {POLICY_NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                policyKey === item.key
                  ? "bg-maroon text-white"
                  : "bg-surface text-maroon border border-border hover:bg-surface-strong"
              }`}
            >
              {t(item.label)}
            </Link>
          ))}
        </div>

        <article className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-xs space-y-4 text-sm sm:text-base text-foreground/90 leading-relaxed">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}

          <div className="mt-6 pt-5 border-t border-border/70 text-xs text-muted space-y-1">
            <div className="font-semibold text-maroon">
              {identity?.name || "Shri Rameshwar Hanuman Dham Mandir Trust"}
            </div>
            <div>{identity?.address_full}</div>
            {identity?.email && (
              <div>
                {t("Compliance & Queries:")}{" "}
                <a
                  href={`mailto:${identity.email}`}
                  className="text-primary font-semibold hover:underline"
                >
                  {identity.email}
                </a>
              </div>
            )}
          </div>
        </article>
      </div>
    </AppLayout>
  );
}
