import { ReactNode, useEffect } from "react";
import { APP_THEME, getThemeCssVariables } from "@/config/theme";
import { Navbar } from "@/Components/Navbar";
import { Footer } from "@/Components/Footer";
import { FloatingActions } from "@/Components/FloatingActions";
import { FlashToaster } from "@/Components/FlashToaster";
import { useTranslation } from "@/i18n/useTranslation";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { t, locale } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const vars = getThemeCssVariables() as Record<string, string>;
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, []);

  return (
    <div
      style={getThemeCssVariables()}
      className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-maroon"
      data-theme-primary={APP_THEME.colors.primary}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t("Skip to main content")}
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingActions />
      <FlashToaster />
    </div>
  );
}
