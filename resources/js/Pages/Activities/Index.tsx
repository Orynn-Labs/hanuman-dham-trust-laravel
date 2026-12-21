import { Head, Link, router, usePage } from "@inertiajs/react";
import { Calendar, MapPin, Sparkles, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem, SharedPageProps } from "@/types/trust";

interface ActivitiesIndexProps {
  latestActivity: ActivityItem | null;
  activities: ActivityItem[];
  categories: string[];
  selectedCategory: string;
}

export default function ActivitiesIndex({
  latestActivity,
  activities,
  categories,
  selectedCategory,
}: ActivitiesIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick, locale } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.activities;
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const filterCategory = (cat: string) => {
    router.get(
      "/activities",
      cat === "All" ? {} : { category: cat },
      { preserveState: true, preserveScroll: true }
    );
  };

  return (
    <AppLayout>
      <Head title={t("Latest & Recent Activities")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {copy?.kicker || t("Seva Chronicles")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
            {copy?.heading || t("Latest & Recent Activities")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            {copy?.subtitle ||
              t("Follow our latest charitable drives, Mangalwar Bhandara meals, Gau Seva outreach, and community welfare activities in Bareilly.")}
          </p>
        </div>

        {/* Latest Activity Spotlight */}
        {latestActivity && (
          <section className="rounded-3xl border border-amber-300/80 bg-white overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative min-h-[260px] bg-surface">
              <img
                src={latestActivity.image_path || "/images/hero-mandir-banner.jpg"}
                alt={latestActivity.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1 text-xs font-bold text-white shadow">
                <Sparkles className="h-3.5 w-3.5" />
                {t("Latest Activity")}
              </span>
            </div>
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-primary">
                  <span>{latestActivity.category}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(latestActivity.activity_date).toLocaleDateString(dateLocale, {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-maroon">
                  {pick(latestActivity.title, latestActivity.title_hi)}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
                  {pick(latestActivity.summary, latestActivity.summary_hi)}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-xs text-maroon font-medium">
                  {latestActivity.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {pick(latestActivity.location, latestActivity.location_hi)}
                    </span>
                  )}
                  {latestActivity.beneficiaries_count ? (
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      {latestActivity.beneficiaries_count.toLocaleString("en-IN")} {t("Beneficiaries")}
                    </span>
                  ) : null}
                </div>
                <Link
                  href={`/activities/${latestActivity.slug}`}
                  className="inline-flex items-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  {t("Read Full Report →")}
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => filterCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-maroon text-white"
                  : "bg-surface text-maroon border border-border hover:bg-surface-strong"
              }`}
            >
              {t(cat)}
            </button>
          ))}
        </div>

        {/* Recent Activities Grid */}
        <section>
          <h2 className="font-serif text-2xl font-bold text-maroon mb-6">
            {t("Recent Activities Feed")}
          </h2>
          {activities.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface/50 p-8 text-center text-sm text-muted">
              {t("No activities found in this category yet.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activities.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-white overflow-hidden shadow-xs flex flex-col justify-between hover:border-primary/40 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/10] bg-surface overflow-hidden">
                      <img
                        src={item.image_path || "/images/hero-mandir-banner.jpg"}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-xs font-semibold text-primary">
                        {item.category} •{" "}
                        {new Date(item.activity_date).toLocaleDateString(dateLocale, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-bold text-maroon">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-muted leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-border/70 flex items-center justify-between text-xs">
                    <span className="text-muted truncate">{item.location || "Bareilly"}</span>
                    <Link
                      href={`/activities/${item.slug}`}
                      className="font-semibold text-primary hover:underline shrink-0"
                    >
                      {t("Details →")}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
