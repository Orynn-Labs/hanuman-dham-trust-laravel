import { ReactNode, useState } from "react";
import { ChevronDown, Languages } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

interface HindiFieldsSectionProps {
  children: ReactNode;
  defaultOpen?: boolean;
}

/**
 * Collapsible optional Hindi translation container for Admin CMS forms.
 */
export function HindiFieldsSection({
  children,
  defaultOpen = false,
}: HindiFieldsSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { t } = useTranslation();

  return (
    <div className="rounded-xl border border-border/80 bg-surface/40">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-semibold text-maroon hover:bg-surface/70 rounded-xl transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Languages className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>{t("Hindi Translation (Optional)")}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="border-t border-border/70 px-4 py-3.5 space-y-3">
          <p className="text-[11px] text-muted">
            {t("Optional Hindi fields shown when visitors switch language to हिन्दी.")}
          </p>
          {children}
        </div>
      )}
    </div>
  );
}
