import { router } from "@inertiajs/react";
import { Languages } from "lucide-react";
import { useTranslation, type AppLocale } from "@/i18n/useTranslation";

interface LanguageSwitcherProps {
  variant?: "topbar" | "portal" | "light";
  className?: string;
}

export function LanguageSwitcher({
  variant = "topbar",
  className = "",
}: LanguageSwitcherProps) {
  const { locale, t } = useTranslation();

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === locale) {
      return;
    }

    router.post(
      "/locale",
      { locale: nextLocale },
      {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => {
          document.documentElement.lang = nextLocale;
        },
      },
    );
  };

  if (variant === "topbar") {
    return (
      <div
        className={`inline-flex items-center rounded-full border border-amber-300/35 bg-maroon-dark/60 p-0.5 text-[11px] font-semibold ${className}`}
        role="group"
        aria-label={t("Language")}
      >
        <button
          type="button"
          onClick={() => switchLocale("en")}
          className={`rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
            locale === "en"
              ? "bg-amber-400 text-stone-950 font-bold"
              : "text-amber-100/85 hover:text-white"
          }`}
          aria-pressed={locale === "en"}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => switchLocale("hi")}
          className={`rounded-full px-2 py-0.5 font-devanagari transition-colors cursor-pointer ${
            locale === "hi"
              ? "bg-amber-400 text-stone-950 font-bold"
              : "text-amber-100/85 hover:text-white"
          }`}
          aria-pressed={locale === "hi"}
        >
          हिं
        </button>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 text-xs font-semibold ${className}`}
      role="group"
      aria-label={t("Language")}
    >
      <Languages className="ml-1.5 h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
      <button
        type="button"
        onClick={() => switchLocale("en")}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          locale === "en"
            ? "bg-maroon text-amber-50 shadow-xs"
            : "text-muted hover:text-maroon"
        }`}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLocale("hi")}
        className={`rounded-full px-2.5 py-1 font-devanagari transition-colors cursor-pointer ${
          locale === "hi"
            ? "bg-maroon text-amber-50 shadow-xs"
            : "text-muted hover:text-maroon"
        }`}
        aria-pressed={locale === "hi"}
      >
        हिन्दी
      </button>
    </div>
  );
}
