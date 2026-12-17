import { Head } from "@inertiajs/react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { Reveal } from "@/Components/motion/Reveal";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { DonateInteractive } from "@/Components/DonateInteractive";

interface DonateProps {
  initialAmount?: number;
  initialCause?: string;
}

export default function Donate({
  initialAmount = 1100,
  initialCause = "General Trust Fund (Seva & Welfare)",
}: DonateProps) {
  return (
    <AppLayout>
      <Head title="Donate & Support Seva" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 max-w-4xl mb-10">
            <TrustEmblem className="h-20 w-20 shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                Sacred Offering &amp; Charity
              </span>
              <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
                Support a Seva or Charitable Cause
              </h1>
              <p className="mt-3 text-base sm:text-lg text-muted leading-relaxed">
                Every offering strengthens {TRUST_INFO.name}&apos;s public
                religious worship and compassionate community welfare in
                Madhinath, Bareilly.
              </p>
            </div>
          </div>
        </Reveal>

        <DonateInteractive
          initialAmount={initialAmount}
          initialCause={initialCause}
        />
      </div>
    </AppLayout>
  );
}
