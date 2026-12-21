import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { ActivityItem } from "@/types/trust";

interface ActivityShowProps {
  activity: ActivityItem;
  recentActivities: ActivityItem[];
}

export default function ActivityShow({
  activity,
  recentActivities,
}: ActivityShowProps) {
  const { t, pick, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  return (
    <AppLayout>
      <Head title={pick(activity.title, activity.title_hi)} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <Link
          href="/activities"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Back to Latest & Recent Activities")}
        </Link>

        <article className="rounded-3xl border border-border bg-white overflow-hidden shadow-sm">
          <div className="aspect-[16/9] max-h-[440px] w-full bg-surface">
            <img
              src={activity.image_path || "/images/hero-mandir-banner.jpg"}
              alt={activity.title}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-7 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-primary">
              <span className="rounded-full bg-surface px-3 py-1 text-maroon">
                {activity.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(activity.activity_date).toLocaleDateString(dateLocale, {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {activity.location && (
                <span className="inline-flex items-center gap-1 text-muted">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {pick(activity.location, activity.location_hi)}
                </span>
              )}
              {activity.beneficiaries_count ? (
                <span className="inline-flex items-center gap-1 text-muted">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  {activity.beneficiaries_count.toLocaleString("en-IN")} {t("Beneficiaries")}
                </span>
              ) : null}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
              {pick(activity.title, activity.title_hi)}
            </h1>

            <p className="text-base font-medium text-foreground/90 leading-relaxed">
              {pick(activity.summary, activity.summary_hi)}
            </p>

            {(activity.body || activity.body_hi) && (
              <div className="pt-4 border-t border-border text-sm sm:text-base text-muted leading-relaxed whitespace-pre-line">
                {pick(activity.body, activity.body_hi)}
              </div>
            )}
          </div>
        </article>

        {recentActivities.length > 0 && (
          <section>
            <h2 className="font-serif text-2xl font-bold text-maroon mb-5">
              {t("More Recent Activities")}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {recentActivities.map((item) => (
                <Link
                  key={item.id}
                  href={`/activities/${item.slug}`}
                  className="rounded-2xl border border-border bg-white p-4 hover:border-primary/40 transition-colors"
                >
                  <span className="text-xs font-semibold text-primary">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-serif text-base font-bold text-maroon">
                    {pick(item.title, item.title_hi)}
                  </h3>
                  <p className="mt-1.5 text-xs text-muted line-clamp-2">
                    {item.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
