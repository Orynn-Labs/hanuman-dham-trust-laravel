import { useEffect, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart, Menu, X } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { TrustEmblem } from "./TrustEmblem";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Trust" },
  { href: "/programs", label: "Programs & Seva" },
  { href: "/transparency", label: "Transparency" },
  { href: "/contact", label: "Contact & Visit" },
];

function normalizePath(url: string): string {
  const path = url.split("?")[0].replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

export function Navbar() {
  const { url } = usePage();
  const pathname = normalizePath(url || "/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="bg-maroon text-amber-100 text-xs py-1.5 px-4 text-center font-medium tracking-wide">
        <span className="font-devanagari mr-2">{TRUST_INFO.invocation}</span>
        <span className="hidden sm:inline opacity-90">
          • Registered Public Religious &amp; Charitable Trust • Madhinath,
          Bareilly
        </span>
      </div>

      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <TrustEmblem className="h-11 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block font-serif text-base sm:text-lg font-bold text-maroon">
              {TRUST_INFO.shortName}
            </span>
            <span className="block text-[11px] sm:text-xs font-medium text-muted">
              Madhinath, Bareilly (U.P.)
            </span>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? "text-primary bg-surface"
                    : "text-foreground/85 hover:text-primary hover:bg-surface/60"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/donate"
            className="ml-3 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            Donate / Seva
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/donate"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Donate
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface p-2 text-maroon hover:bg-surface-strong"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden border-t border-border bg-background"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-4 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-surface text-primary font-semibold"
                        : "text-foreground hover:bg-surface/60"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
