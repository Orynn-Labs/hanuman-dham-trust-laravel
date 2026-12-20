import { Head, router, usePage } from "@inertiajs/react";
import { Calendar } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, VideoItem } from "@/types/trust";

interface VideosIndexProps {
  videos: VideoItem[];
  categories: string[];
  selectedCategory: string;
}

export default function VideosIndex({
  videos,
  categories,
  selectedCategory,
}: VideosIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.videos;
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const selectCategory = (cat: string) => {
    router.get(
      "/videos",
      cat === "All" ? {} : { category: cat },
      { preserveState: true, preserveScroll: true }
    );
  };

  return (
    <AppLayout>
      <Head title={t("YouTube Videos")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {copy?.kicker || t("Satsang, Aarti & Seva Clips")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
            {copy?.heading || t("YouTube Video Library")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            {copy?.subtitle ||
              t("Watch Hanuman Chalisa recitations, Sundarkand Path, Bhajan Sandhya, and community welfare highlights.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => selectCategory(cat)}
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

        {videos.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/50 p-10 text-center text-sm text-muted">
            {t("No videos found in this category.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {videos.map((vid) => (
              <article
                key={vid.id}
                className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs"
              >
                <div className="aspect-video bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${vid.youtube_id}`}
                    title={vid.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="p-6 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-primary">
                      {vid.category}
                    </span>
                    {vid.published_date && (
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(vid.published_date).toLocaleDateString(dateLocale, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif text-xl font-bold text-maroon">
                    {vid.title}
                  </h2>
                  {vid.description && (
                    <p className="text-sm text-muted leading-relaxed">
                      {vid.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
