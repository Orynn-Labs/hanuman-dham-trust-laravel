import { Head, Link, usePage } from "@inertiajs/react";
import { Calendar, Clock, Heart, MapPin } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { EventItem, SharedPageProps } from "@/types/trust";

interface EventsIndexProps {
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
}

export default function EventsIndex({
  upcomingEvents,
  pastEvents,
}: EventsIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick, locale } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.events;
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  return (
    <AppLayout>
      <Head title={t("Upcoming Events")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {copy?.kicker || t("Mandir & Community Calendar")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {copy?.heading || t("Upcoming Events & Mahotsavs")}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
              {copy?.subtitle ||
                t("Join our upcoming Sundarkand recitals, Mangalwar Bhandaras, free medical camps, and sacred festivals in Madhinath, Bareilly.")}
            </p>
          </div>
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover shrink-0"
          >
            <Heart className="h-4 w-4" />
            {t("Sponsor an Event Seva")}
          </Link>
        </div>

        <section>
          <h2 className="font-serif text-2xl font-bold text-maroon mb-6">
            {t("Upcoming Schedule")}
          </h2>
          {upcomingEvents.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface/60 p-8 text-center text-sm text-muted">
              {t("No upcoming events scheduled right now. Please check back soon.")}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-surface">
                      <img
                        src={ev.banner_path || "/images/program-mahotsav.jpg"}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-maroon/90 px-3 py-1 text-xs font-semibold text-amber-200">
                        {ev.category}
                      </span>
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-primary">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(ev.event_date).toLocaleDateString(dateLocale, {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                        {ev.start_time && (
                          <span className="inline-flex items-center gap-1 text-maroon">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {ev.start_time}
                            {ev.end_time ? ` – ${ev.end_time}` : ""}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-xl font-bold text-maroon">
                        {pick(ev.title, ev.title_hi)}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed">
                        {pick(ev.description || ev.summary, ev.description_hi || ev.summary_hi)}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-surface/50 border-t border-border text-xs text-maroon font-medium flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>{pick(ev.venue, ev.venue_hi)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {pastEvents.length > 0 && (
          <section>
            <h2 className="font-serif text-2xl font-bold text-maroon mb-6">
              {t("Past Events Archive")}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-border bg-surface/50 p-5"
                >
                  <div className="text-xs font-semibold text-primary">
                    {new Date(ev.event_date).toLocaleDateString(dateLocale, {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    • {ev.category}
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-bold text-maroon">
                    {ev.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-muted">{ev.summary}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
