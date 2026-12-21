import { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { TrustEmblem } from "./TrustEmblem";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

const NAV_GROUPS = [
  {
    label: "About",
    items: [
      { href: "/about", label: "About Us & NGO" },
      { href: "/about#objectives", label: "Our Objectives" },
      { href: "/about#president-message", label: "President's Message" },
      { href: "/about#management-team", label: "Management Team" },
      { href: "/transparency", label: "Transparency & 354(4)" },
    ],
  },
  {
    label: "Seva & Media",
    items: [
      { href: "/programs", label: "Programs & Seva" },
      { href: "/activities", label: "Latest & Recent Activities" },
      { href: "/events", label: "Upcoming Events" },
      { href: "/gallery", label: "Photo Gallery" },
      { href: "/videos", label: "YouTube Videos" },
      { href: "/news-room", label: "News Room & Press Notes" },
    ],
  },
  {
    label: "Community",
    items: [
      { href: "/membership", label: "Membership Application Form" },
      { href: "/member-verification", label: "Member Verification" },
      { href: "/certificate-verification", label: "Certificate Verification" },
      { href: "/donors", label: "List of Donors" },
      { href: "/contact", label: "Contact & Google Map" },
    ],
  },
];

function normalizePath(url: string): string {
  const path = url.split("?")[0].replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

export function Navbar() {
  const { url, props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const pathname = normalizePath(url || "/");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const user = props.auth?.user;
  const identity = props.siteSettings?.trust_identity;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="w-full bg-maroon text-amber-100 text-xs py-1.5 px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
        <div className="font-medium tracking-wide">
          <span className="font-devanagari mr-2">
            {identity?.invocation || TRUST_INFO.invocation}
          </span>
          <span className="hidden sm:inline opacity-90">
            • {identity?.tagline || t("Registered Public Religious & Charitable Trust • Madhinath, Bareilly")}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/member"}
                className="inline-flex items-center gap-1 text-amber-300 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {user.role === "admin" ? t("Admin Console") : t("Member Portal")}
              </Link>
              <span className="opacity-40">|</span>
              <button
                type="button"
                onClick={() => router.post("/logout")}
                aria-label={t("Logout")}
                className="inline-flex items-center gap-1 text-amber-100 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {t("Logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/member/login"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                {t("Member Login")}
              </Link>
              <span className="opacity-40">|</span>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t("Admin Login")}
              </Link>
              <span className="opacity-40">|</span>
              <Link
                href="/membership"
                className="inline-flex items-center gap-1 text-amber-300 hover:text-white transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                {t("Sign Up")}
              </Link>
            </>
          )}
          <LanguageSwitcher variant="topbar" />
        </div>
      </div>

      <nav
        aria-label="Primary Navigation"
        className="flex w-full items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <TrustEmblem className="h-11 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block font-serif text-base sm:text-lg font-bold text-maroon">
              {identity?.short_name || TRUST_INFO.shortName}
            </span>
            <span className="block text-[11px] sm:text-xs font-medium text-muted">
              {identity?.address_locality || "Madhinath"}, {identity?.address_state || "U.P."}
            </span>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          <Link
            href="/"
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              pathname === "/"
                ? "text-primary bg-surface"
                : "text-foreground/85 hover:text-primary hover:bg-surface/60"
            }`}
          >
            {t("Home")}
          </Link>

          {NAV_GROUPS.map((group) => (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => setOpenDropdown(group.label)}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((cur) => (cur === group.label ? null : group.label))
                }
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg text-foreground/85 hover:text-primary hover:bg-surface/60 transition-colors cursor-pointer"
              >
                {t(group.label)}
                <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              </button>
              {openDropdown === group.label && (
                <div className="absolute left-0 top-full pt-1 w-60 z-50">
                  <div className="rounded-2xl border border-border bg-white shadow-xl py-2">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2 text-sm text-foreground/90 hover:bg-surface hover:text-primary transition-colors"
                      >
                        {t(item.label)}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          <Link
            href="/membership"
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              pathname === "/membership"
                ? "text-primary bg-surface"
                : "text-foreground/85 hover:text-primary hover:bg-surface/60"
            }`}
          >
            {t("Join Trust")}
          </Link>

          <Link
            href="/contact"
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              pathname === "/contact"
                ? "text-primary bg-surface"
                : "text-foreground/85 hover:text-primary hover:bg-surface/60"
            }`}
          >
            {t("Contact")}
          </Link>

          <Link
            href="/donate"
            className="ml-2 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-hover hover:shadow-md"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {t("Donate / Seva")}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/donate"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            {t("Donate")}
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? t("Close menu") : t("Open menu")}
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
            className="lg:hidden overflow-hidden border-t border-border bg-background max-h-[80vh] overflow-y-auto"
          >
            <div className="space-y-3 px-4 py-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-maroon hover:bg-surface"
              >
                {t("Home")}
              </Link>
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-primary">
                    {t(group.label)}
                  </div>
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface"
                    >
                      {t(item.label)}
                    </Link>
                  ))}
                </div>
              ))}
              <div className="pt-2 border-t border-border flex flex-wrap gap-2">
                {user ? (
                  <>
                    <Link
                      href={user.role === "admin" ? "/admin" : "/member"}
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-maroon"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {user.role === "admin" ? t("Admin Console") : t("Member Portal")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        router.post("/logout");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {t("Logout")}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/member/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-maroon"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      {t("Member Login")}
                    </Link>
                    <Link
                      href="/admin/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-maroon"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t("Admin Login")}
                    </Link>
                    <Link
                      href="/membership"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {t("Sign Up")}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
