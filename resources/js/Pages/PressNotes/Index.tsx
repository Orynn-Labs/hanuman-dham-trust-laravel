import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import {
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Newspaper,
  X,
} from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { useTranslation } from "@/i18n/useTranslation";
import type { PressNoteItem, SharedPageProps } from "@/types/trust";

interface PressNotesIndexProps {
  items: PressNoteItem[];
  activeTab: "all" | "news_room" | "press_note";
}

export default function PressNotesIndex({
  items,
  activeTab,
}: PressNotesIndexProps) {
  const { t } = useTranslation();
  const { url } = usePage<SharedPageProps>();
  const [pdfDoc, setPdfDoc] = useState<PdfViewerDocument | null>(null);
  const [activeImage, setActiveImage] = useState<PressNoteItem | null>(null);

  const isPressNotesRoute = url.startsWith("/press-notes");

  const selectTab = (tab: "all" | "news_room" | "press_note") => {
    const base = isPressNotesRoute ? "/press-notes" : "/news-room";
    router.get(base, { tab }, { preserveState: true, preserveScroll: true });
  };

  return (
    <AppLayout>
      <Head title={t("News Room & Press Notes")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            {t("Media & Official Statements")}
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
            {t("News Room & Press Notes")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
            {t("Newspaper clippings, media coverage, and official press releases issued by Shri Hanuman Dham Trust (Reg.).")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: "All Media" },
            { id: "news_room" as const, label: "News Room" },
            { id: "press_note" as const, label: "Press Notes" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-maroon text-white"
                  : "bg-surface text-maroon border border-border hover:bg-surface-strong"
              }`}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface/50 p-10 text-center text-sm text-muted">
            {t("No news coverage or press notes have been published yet.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isPdf = item.attachment_type === "pdf" && item.attachment_path;
              const isImage = item.attachment_type === "image" && item.attachment_path;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-white shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {isImage ? (
                      <button
                        type="button"
                        onClick={() => setActiveImage(item)}
                        className="group block w-full aspect-[16/10] bg-surface overflow-hidden rounded-t-2xl cursor-pointer"
                      >
                        <img
                          src={item.attachment_path!}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ) : (
                      <div className="flex items-center justify-between px-5 pt-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                            item.type === "news_room"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-maroon/10 text-maroon"
                          }`}
                        >
                          {item.type === "news_room" ? (
                            <Newspaper className="h-3.5 w-3.5" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" />
                          )}
                          {item.type === "news_room" ? t("News Room") : t("Press Note")}
                        </span>
                        {item.published_date && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <Calendar className="h-3.5 w-3.5 text-primary" />
                            {item.published_date.slice(0, 10)}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="p-5 space-y-2">
                      {isImage && (
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              item.type === "news_room"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-maroon/10 text-maroon"
                            }`}
                          >
                            {item.type === "news_room" ? t("News Room") : t("Press Note")}
                          </span>
                          {item.published_date && (
                            <span className="text-xs text-muted">
                              {item.published_date.slice(0, 10)}
                            </span>
                          )}
                        </div>
                      )}

                      {item.source && (
                        <div className="text-xs font-bold uppercase tracking-wider text-primary">
                          {item.source}
                        </div>
                      )}
                      <h2 className="font-serif text-lg font-bold text-maroon leading-snug">
                        {item.title}
                      </h2>
                      {item.summary && (
                        <p className="text-sm text-muted leading-relaxed line-clamp-3">
                          {item.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isPdf && (
                        <>
                          <IconActionButton
                            icon={Eye}
                            label={t("Preview PDF")}
                            onClick={() =>
                              setPdfDoc({
                                title: item.title,
                                subtitle: item.source || undefined,
                                previewUrl: `/press-notes/${item.id}/attachment?preview=1`,
                                downloadUrl: `/press-notes/${item.id}/attachment`,
                              })
                            }
                          />
                          <IconActionLink
                            icon={Download}
                            label={t("Download PDF")}
                            href={`/press-notes/${item.id}/attachment`}
                            className="bg-primary text-white hover:bg-primary-hover"
                          />
                        </>
                      )}
                      {isImage && (
                        <IconActionButton
                          icon={ImageIcon}
                          label={t("View Clipping")}
                          onClick={() => setActiveImage(item)}
                        />
                      )}
                    </div>

                    {item.external_url && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        {t("Read Coverage")}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Image Clipping Lightbox Modal */}
      {activeImage && activeImage.attachment_path && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-3xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              aria-label={t("Close lightbox")}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activeImage.attachment_path}
              alt={activeImage.title}
              className="max-h-[70vh] w-full object-contain bg-stone-950"
            />
            <div className="p-5 bg-white">
              {activeImage.source && (
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {activeImage.source}
                </span>
              )}
              <h3 className="mt-1 font-serif text-xl font-bold text-maroon">
                {activeImage.title}
              </h3>
              {activeImage.summary && (
                <p className="mt-1 text-sm text-muted">{activeImage.summary}</p>
              )}
            </div>
          </div>
        </div>
      )}

      <PdfViewerModal document={pdfDoc} onClose={() => setPdfDoc(null)} />
    </AppLayout>
  );
}
