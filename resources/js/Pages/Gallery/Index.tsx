import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Calendar, Check, Link2, X } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { GalleryItem, SharedPageProps } from "@/types/trust";

interface GalleryIndexProps {
  items: GalleryItem[];
  categories: string[];
  selectedCategory: string;
  years?: string[];
  selectedYear?: string;
}

function resolveItemYear(item: GalleryItem): string | null {
  if (!item.taken_on) return null;
  const match = /^(\d{4})/.exec(item.taken_on);
  return match ? match[1] : null;
}

export default function GalleryIndex({
  items,
  categories,
  selectedCategory,
  years = [],
  selectedYear = "All",
}: GalleryIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.gallery;
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const applyFilters = (cat: string, year: string) => {
    const params: Record<string, string> = {};
    if (cat && cat !== "All") params.category = cat;
    if (year && year !== "All") params.year = year;
    router.get("/gallery", params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleCopyArchiveLink = async () => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== "All") {
      params.set("category", selectedCategory);
    }
    if (selectedYear && selectedYear !== "All") {
      params.set("year", selectedYear);
    }
    const qs = params.toString();
    const shareUrl = `${window.location.origin}/gallery${qs ? `?${qs}` : ""}`;
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored if clipboard permissions are blocked
    }
  };

  return (
    <AppLayout>
      <Head title={t("Photo Gallery")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {copy?.kicker || t("Visual Chronicles")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
            {copy?.heading || t("Mandir & Seva Photo Gallery")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            {copy?.subtitle ||
              t("Glimpses of daily Nitya Pooja, Gau Seva, Bal Sanskar education kits, winter relief drives, and Hanuman Jayanti celebrations.")}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => applyFilters(cat, selectedYear)}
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

          {years.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted mr-1">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {t("Filter by Year")}:
                </span>
                {["All", ...years].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => applyFilters(selectedCategory, yr)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedYear === yr
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-maroon border border-border hover:bg-surface"
                    }`}
                  >
                    {yr === "All" ? t("All Years") : yr}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyArchiveLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    {t("Link copied")}
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-primary" />
                    {t("Copy Archive Link")}
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/50 p-10 text-center text-sm text-muted">
            {t("No photos found matching the selected filters.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const itemYear = resolveItemYear(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePhoto(item)}
                  className="group text-left rounded-2xl border border-border bg-white overflow-hidden shadow-xs hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-surface overflow-hidden">
                    <img
                      src={item.image_path}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        {item.category}
                      </span>
                      {itemYear && (
                        <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-maroon">
                          {itemYear}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 font-serif text-base font-bold text-maroon">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="mt-1 text-xs text-muted line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-3xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label={t("Close lightbox")}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.image_path}
              alt={activePhoto.title}
              className="max-h-[70vh] w-full object-contain bg-stone-950"
            />
            <div className="p-5 bg-white">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {activePhoto.category}
                </span>
                {resolveItemYear(activePhoto) && (
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-maroon">
                    {resolveItemYear(activePhoto)}
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-serif text-xl font-bold text-maroon">
                {activePhoto.title}
              </h3>
              {activePhoto.caption && (
                <p className="mt-1 text-sm text-muted">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
