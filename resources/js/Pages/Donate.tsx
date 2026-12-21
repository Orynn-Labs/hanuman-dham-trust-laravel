import { Head, usePage } from "@inertiajs/react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { Reveal } from "@/Components/motion/Reveal";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { DonateInteractive } from "@/Components/DonateInteractive";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface DonateProps {
  initialAmount?: number;
  initialCause?: string;
  razorpay?: {
    enabled: boolean;
    keyId: string | null;
    currency: string;
  };
}

export default function Donate({
  initialAmount = 1100,
  initialCause = "General Trust Fund (Seva & Welfare)",
  razorpay,
}: DonateProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.donate;
  const identity = props.siteSettings?.trust_identity;

  return (
    <AppLayout>
      <Head title={t("Donate & Support Seva")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 max-w-4xl mb-10">
            <TrustEmblem className="h-20 w-20 shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {copy?.kicker || t("Sacred Offering & Charity")}
              </span>
              <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
                {copy?.heading || t("Support a Seva or Charitable Cause")}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-muted leading-relaxed">
                {copy?.subtitle ||
                  t("Every offering strengthens :name's public religious worship and compassionate community welfare in Madhinath, Bareilly.", {
                    name: identity?.name || TRUST_INFO.name,
                  })}
              </p>
            </div>
          </div>
        </Reveal>

        <DonateInteractive
          initialAmount={initialAmount}
          initialCause={initialCause}
          razorpay={razorpay}
        />
      </div>
    </AppLayout>
  );
}
