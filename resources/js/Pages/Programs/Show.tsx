import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft, Calendar, CheckCircle2, Heart, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { getProgramBySlug } from "@/data/programs";
import { TRUST_INFO } from "@/data/trust";
import { AppImage } from "@/Components/AppImage";
import { CampaignProgressBar } from "@/Components/CampaignProgressBar";
import { ProgramIcon } from "@/Components/ProgramIcon";
import { Reveal } from "@/Components/motion/Reveal";
import { useTranslation } from "@/i18n/useTranslation";
import type { ProgramItem, SharedPageProps } from "@/types/trust";

interface ProgramShowProps {
  slug: string;
  programData?: ProgramItem | null;
}

export default function ProgramShow({ slug, programData }: ProgramShowProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick } = useTranslation();
  const validity =
    props.siteSettings?.transparency_legal?.validity_period ||
    TRUST_INFO.legal.validityPeriod;
  const program =
    programData ||
    props.programs?.find((p) => p.slug === slug) ||
    getProgramBySlug(slug);

  if (!program) {
    return (
      <AppLayout>
        <Head title={t("Program Not Found")} />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-bold text-maroon">
            {t("Program Not Found")}
          </h1>
          <Link
            href="/programs"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("Back to all Programs & Seva")}
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Head title={program.title} />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          href="/programs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover mb-8"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("Back to all Programs & Seva")}
        </Link>

        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
            <div className="relative aspect-[16/9] max-h-[380px] w-full bg-surface">
              <AppImage
                src={program.image}
                alt={program.imageAlt}
                width={880}
                height={660}
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary">
                  <ProgramIcon name={program.iconName} className="w-7 h-7" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-surface px-3 py-1 text-xs font-semibold text-maroon">
                    {t(program.category)}
                  </span>
                  <p className="font-devanagari text-sm font-semibold text-primary mt-1">
                    {program.hindiTitle}
                  </p>
                </div>
              </div>

              <h1 className="mt-5 font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
                {pick(program.title, program.hindiTitle)}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
                {pick(program.overview, program.overviewHi)}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl bg-surface/70 p-5 border border-border/70">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-maroon">
                      {t("Schedule")}
                    </h2>
                    <p className="mt-1 text-sm text-foreground">{pick(program.schedule, program.scheduleHi)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-maroon">
                      {t("Who It Serves")}
                    </h2>
                    <p className="mt-1 text-sm text-foreground">{pick(program.beneficiaries, program.beneficiariesHi)}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="font-serif text-xl font-bold text-maroon mb-4">
                  {t("Key Highlights")}
                </h2>
                <ul className="space-y-3">
                  {program.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm sm:text-base text-foreground/90"
                    >
                      <CheckCircle2
                        className="h-5 w-5 text-primary shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {program.goalAmount && program.goalAmount > 0 && (
                <div className="mt-6">
                  <CampaignProgressBar
                    goalAmount={program.goalAmount}
                    raisedAmount={program.raisedAmount}
                    donorCount={program.donorCount}
                  />
                </div>
              )}

              <div className="mt-10 rounded-2xl bg-maroon text-amber-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {t("Suggested Seva Contribution")}
                  </span>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                    ₹{program.suggestedSevaInr.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-amber-100/80 mt-1">
                    {t("Eligible under Trust approval u/s 354(4)")} ({validity})
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/donate?cause=${encodeURIComponent(program.title)}&amount=${program.suggestedSevaInr}`}
                    className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-stone-950 hover:bg-amber-400 transition-colors"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    {t("Sponsor This Seva")}
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    {t("Volunteer")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </AppLayout>
  );
}
