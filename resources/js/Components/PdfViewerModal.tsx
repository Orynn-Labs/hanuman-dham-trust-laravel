import { useEffect } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { IconActionLink } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";

export interface PdfViewerDocument {
  title: string;
  subtitle?: string;
  previewUrl: string;
  downloadUrl: string;
}

interface PdfViewerModalProps {
  document: PdfViewerDocument | null;
  onClose: () => void;
}

export function PdfViewerModal({ document: doc, onClose }: PdfViewerModalProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!doc) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [doc, onClose]);

  if (!doc) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
    >
      <div
        className="w-full max-w-4xl rounded-3xl border border-border bg-white overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-maroon text-amber-50 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-bold text-white truncate">
              {doc.title}
            </h3>
            {doc.subtitle && (
              <p className="text-xs font-mono text-amber-200 truncate">
                {doc.subtitle}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={doc.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {t("Open in New Tab")}
            </a>
            <IconActionLink
              icon={Download}
              label={t("Download PDF")}
              href={doc.downloadUrl}
              tooltipPosition="bottom"
              tooltipAlign="right"
              className="bg-amber-500 text-stone-950 hover:bg-amber-400"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close preview")}
              className="rounded-full p-1.5 text-amber-200 hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-stone-100 min-h-[540px]">
          <iframe
            src={doc.previewUrl}
            title={doc.title}
            className="w-full h-[70vh] min-h-[540px] border-0"
          />
        </div>
      </div>
    </div>
  );
}
