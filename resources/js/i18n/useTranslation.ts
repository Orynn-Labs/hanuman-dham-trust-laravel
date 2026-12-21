import { usePage } from "@inertiajs/react";
import type { SharedPageProps } from "@/types/trust";
import { HI_TRANSLATIONS } from "./hi";

export type AppLocale = "en" | "hi";

export function useTranslation() {
  const { props } = usePage<SharedPageProps>();
  const locale: AppLocale = props.locale === "hi" ? "hi" : "en";

  const t = (
    text: string,
    vars?: Record<string, string | number>,
  ): string => {
    const base = locale === "hi" ? (HI_TRANSLATIONS[text] ?? text) : text;
    if (!vars) {
      return base;
    }

    return Object.entries(vars).reduce(
      (acc, [key, value]) => acc.replaceAll(`:${key}`, String(value)),
      base,
    );
  };

  const pick = (en?: string | null, hi?: string | null): string => {
    if (locale === "hi" && hi && hi.trim() !== "") {
      return hi;
    }

    return en ?? "";
  };

  return {
    t,
    pick,
    locale,
    isHindi: locale === "hi",
  };
}
