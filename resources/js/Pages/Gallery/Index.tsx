import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { X } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { GalleryItem, SharedPageProps } from "@/types/trust";

interface GalleryIndexProps {
  items: GalleryItem[];
  categories: string[];
  selectedCategory: string;
}

export default function GalleryIndex({
  items,
  categories,
  selectedCategory,
}: GalleryIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.gallery;
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);

  const selectCategory = (cat: string) => {
    router.get(
      "/gallery",
      cat === "All" ? {} : { category: cat },
      { preserveState: true, preserveScroll: true }
    );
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

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/50 p-10 text-center text-sm text-muted">
            {t("No photos found in this category.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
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
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    {item.category}
                  </span>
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
            ))}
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
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {activePhoto.category}
              </span>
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
