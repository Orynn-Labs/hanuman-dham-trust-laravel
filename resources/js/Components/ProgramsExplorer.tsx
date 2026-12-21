import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { PROGRAMS, type ProgramCategory } from "@/data/programs";
import { AppImage } from "./AppImage";
import { CampaignProgressBar } from "./CampaignProgressBar";
import { ProgramIcon } from "./ProgramIcon";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

const FILTERS: Array<"All" | ProgramCategory> = [
  "All",
  "Religious Seva",
  "Charitable Welfare",
];

export function ProgramsExplorer() {
  const { props } = usePage<SharedPageProps>();
  const { t, pick, locale } = useTranslation();
  const [selected, setSelected] = useState<"All" | ProgramCategory>("All");
  const shouldReduceMotion = useReducedMotion();

  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;

  const filteredPrograms =
    selected === "All"
      ? programList
      : programList.filter((item) => item.category === selected);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter Trust programs by category"
        className="flex flex-wrap gap-2.5 mb-8"
      >
        {FILTERS.map((filter) => {
          const active = selected === filter;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(filter)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-primary text-white shadow-sm"
                  : "bg-surface text-maroon hover:bg-surface-strong border border-border"
              }`}
            >
              {t(filter)}
            </button>
          );
        })}
      </div>

      <motion.div
        layout={!shouldReduceMotion}
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filteredPrograms.map((program) => (
            <motion.article
              key={program.slug}
              layout={!shouldReduceMotion}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-white shadow-xs transition-shadow hover:border-primary/40 hover:shadow-lg"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  <AppImage
                    src={program.image}
                    alt={program.imageAlt}
                    width={880}
                    height={660}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-background/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-maroon shadow-xs">
                    {t(program.category)}
                  </span>
                </div>

                <div className="p-6 pb-0">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary shrink-0">
                      <ProgramIcon name={program.iconName} className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-lg font-bold text-maroon group-hover:text-primary transition-colors leading-snug">
                        {program.title}
                      </h2>
                      <p className="font-devanagari text-xs font-medium text-primary/90">
                        {program.hindiTitle}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted leading-relaxed">
                    {pick(program.shortDescription, program.shortDescriptionHi)}
                  </p>

                  <p className="mt-3 text-xs text-foreground/80 font-medium">
                    {t("Schedule:")} <span className="text-muted">{pick(program.schedule, program.scheduleHi)}</span>
                  </p>

                  {program.goalAmount && program.goalAmount > 0 && (
                    <div className="mt-4">
                      <CampaignProgressBar
                        goalAmount={program.goalAmount}
                        raisedAmount={program.raisedAmount}
                        donorCount={program.donorCount}
                        donateHref={`/donate?cause=${encodeURIComponent(program.title)}&amount=${program.suggestedSevaInr}`}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 pt-4 mt-4 border-t border-border/70 flex items-center justify-between">
                <span className="text-xs font-semibold text-maroon">
                  {t("Seva:")} ₹{program.suggestedSevaInr.toLocaleString("en-IN")}
                </span>
                <Link
                  href={`/programs/${program.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
                >
                  {t("Details")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
