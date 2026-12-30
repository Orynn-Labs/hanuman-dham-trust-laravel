import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
  Activity,
  Award,
  Bell,
  Calendar,
  ChevronDown,
  FileBadge2,
  FileText,
  Flame,
  HeartHandshake,
  Home,
  IdCard,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  MessageSquareWarning,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Quote,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  TrendingDown,
  UserCheck,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { LanguageSwitcher } from "@/Components/LanguageSwitcher";
import { FlashToaster } from "@/Components/FlashToaster";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface PortalLayoutProps {
  children: ReactNode;
  portal: "admin" | "member";
  title: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const COLLAPSE_STORAGE_KEY = "portal_sidebar_collapsed";

export function PortalLayout({ children, portal, title }: PortalLayoutProps) {
  const { url, props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const user = props.auth?.user;
  const adminBadges = user?.admin_badges;
  const currentPath = url.split("?")[0].replace(/\/+$/, "") || "/";

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors in restricted browsers
      }
      return next;
    });
  };

  const memberGroups: NavGroup[] = useMemo(
    () => [
      {
        id: "core",
        label: "Core",
        items: [{ href: "/member", label: "Overview", icon: LayoutDashboard }],
      },
      {
        id: "credentials",
        label: "Membership & Credentials",
        items: [
          { href: "/member/id-card", label: "Ready-Made ID Card", icon: IdCard },
          { href: "/member/appointment-letters", label: "Appointment Letters", icon: FileBadge2 },
          { href: "/member/certificates", label: "My Certificates", icon: Award },
        ],
      },
      {
        id: "seva",
        label: "Seva & Contributions",
        items: [
          { href: "/member/donations", label: "My Donation Receipts", icon: FileText },
        ],
      },
      {
        id: "updates",
        label: "Updates & Account",
        items: [
          {
            href: "/member/notices",
            label: "Notices",
            icon: Bell,
            badge: user?.unread_notices_count || 0,
          },
          { href: "/member/profile", label: "My Profile", icon: Users },
        ],
      },
    ],
    [user?.unread_notices_count]
  );

  const adminGroups: NavGroup[] = useMemo(
    () => [
      {
        id: "core",
        label: "Core",
        items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
      },
      {
        id: "membership",
        label: "Membership & Credentials",
        items: [
          {
            href: "/admin/membership-applications",
            label: "Membership Forms",
            icon: UserCheck,
            badge: adminBadges?.applications || 0,
          },
          {
            href: "/admin/renewals",
            label: "Member Renewals",
            icon: RefreshCw,
            badge: adminBadges?.renewals || 0,
          },
          { href: "/admin/members", label: "Members & ID Cards", icon: IdCard },
          { href: "/admin/appointment-letters", label: "Appointment Letters", icon: FileBadge2 },
          { href: "/admin/certificates", label: "Certificates", icon: Award },
        ],
      },
      {
        id: "finance",
        label: "Finance & Donations",
        items: [
          {
            href: "/admin/donations",
            label: "Donations & Cash Receipts",
            icon: HeartHandshake,
            badge: adminBadges?.donations || 0,
          },
          {
            href: "/admin/expenses",
            label: "Expenses & Outgoing",
            icon: TrendingDown,
            badge: adminBadges?.expenses || 0,
          },
          { href: "/admin/cash-flow", label: "Cash Flow & Balance", icon: Wallet },
          { href: "/admin/reports", label: "Financial Reports", icon: FileText },
        ],
      },
      {
        id: "content",
        label: "Content & Media",
        items: [
          { href: "/admin/notices", label: "Notice System", icon: Bell },
          { href: "/admin/events", label: "Upcoming Events", icon: Calendar },
          { href: "/admin/activities", label: "Latest & Recent Activities", icon: Activity },
          { href: "/admin/gallery", label: "Photo Gallery", icon: ImageIcon },
          { href: "/admin/videos", label: "YouTube Videos", icon: Video },
          { href: "/admin/press-notes", label: "News Room & Press Notes", icon: Newspaper },
          { href: "/admin/team", label: "Management Team", icon: Users },
          { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
          { href: "/admin/programs", label: "Programs & Seva", icon: Flame },
          { href: "/admin/content", label: "Content Studio (CMS)", icon: Settings },
        ],
      },
      {
        id: "governance",
        label: "Support & Governance",
        items: [
          { href: "/admin/inquiries", label: "Contact Inquiries", icon: MessageSquare },
          {
            href: "/admin/grievances",
            label: "Complaints & Grievances",
            icon: MessageSquareWarning,
            badge: adminBadges?.grievances || 0,
          },
          { href: "/admin/email-logs", label: "Email Action Logs", icon: Mail },
          { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldCheck },
        ],
      },
    ],
    [adminBadges]
  );

  const navGroups = portal === "admin" ? adminGroups : memberGroups;

  const isActiveLink = (href: string) =>
    href === `/${portal}`
      ? currentPath === href
      : currentPath === href || currentPath.startsWith(`${href}/`);

  const activeGroupId = useMemo(() => {
    const found = navGroups.find((g) => g.items.some((i) => isActiveLink(i.href)));
    return found?.id ?? "core";
  }, [navGroups, currentPath]);

  const [openGroup, setOpenGroup] = useState<string>(activeGroupId);

  useEffect(() => {
    setOpenGroup(activeGroupId);
  }, [activeGroupId]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredNavItems = useMemo(() => {
    if (!normalizedQuery) return [];
    return navGroups.flatMap((g) =>
      g.items.filter((item) => {
        const en = item.label.toLowerCase();
        const hi = t(item.label).toLowerCase();
        return en.includes(normalizedQuery) || hi.includes(normalizedQuery);
      })
    );
  }, [navGroups, normalizedQuery, t]);

  const handleLogout = () => {
    router.post("/logout");
  };

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActiveLink(item.href);
    const badgeCount = Number(item.badge || 0);
    const translated = t(item.label);

    return (
      <Link
        key={item.href}
        href={item.href}
        title={collapsed ? translated : undefined}
        aria-label={collapsed ? translated : undefined}
        onClick={() => setSidebarOpen(false)}
        className={`relative flex items-center ${
          collapsed ? "lg:justify-center lg:px-2" : "justify-between px-3.5"
        } gap-2 rounded-xl py-2.5 text-sm font-medium transition-colors ${
          active
            ? "bg-amber-500 text-stone-950 font-semibold shadow-xs"
            : "text-amber-100/85 hover:bg-amber-900/60 hover:text-white"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={collapsed ? "truncate lg:hidden" : "truncate"}>
            {translated}
          </span>
        </span>
        {badgeCount > 0 && (
          <>
            <span
              className={`rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white shrink-0 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              {badgeCount}
            </span>
            {collapsed && (
              <span
                aria-hidden="true"
                className="hidden lg:block absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-maroon"
              />
            )}
          </>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-maroon text-amber-50 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          collapsed ? "lg:w-20" : "lg:w-72"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div
          className={`flex items-center ${
            collapsed ? "lg:justify-center lg:px-3" : "justify-between px-5"
          } py-4 border-b border-amber-800/60`}
        >
          <Link
            href="/"
            className={`flex items-center gap-3 min-w-0 ${collapsed ? "lg:hidden" : ""}`}
          >
            <TrustEmblem className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <span className="block font-serif text-sm font-bold text-white leading-tight truncate">
                Hanuman Dham Trust
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                {portal === "admin" ? t("Admin Console") : t("Member Portal")}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            title={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-amber-200 hover:bg-amber-900/60 hover:text-white transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-amber-200 hover:bg-amber-900/50"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Filter (Expanded Only — Consistent Across Admin & Member) */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1">
            <div className="relative">
              <Search
                className="h-3.5 w-3.5 text-amber-300/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search menu...")}
                aria-label={t("Search menu...")}
                className="w-full rounded-xl border border-amber-800/70 bg-amber-950/50 pl-8 pr-7 py-1.5 text-xs text-amber-50 placeholder:text-amber-200/50 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-amber-300/80 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
          {normalizedQuery && !collapsed ? (
            filteredNavItems.length > 0 ? (
              filteredNavItems.map((item) => renderNavLink(item))
            ) : (
              <p className="px-3 py-4 text-xs text-amber-200/70 text-center">
                {t("No matching menu items")}
              </p>
            )
          ) : collapsed ? (
            navGroups.flatMap((g) => g.items).map((item) => renderNavLink(item))
          ) : (
            navGroups.map((group) => {
              const isOpen = openGroup === group.id;
              const groupBadges = group.items.reduce(
                (sum, item) => sum + Number(item.badge || 0),
                0
              );

              return (
                <div key={group.id} className="space-y-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenGroup((cur) => (cur === group.id ? "" : group.id))
                    }
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300/90 hover:bg-amber-900/40 transition-colors cursor-pointer"
                  >
                    <span className="truncate">{t(group.label)}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {!isOpen && groupBadges > 0 && (
                        <span className="rounded-full bg-primary px-1.5 py-0.2 text-[10px] font-bold text-white">
                          {groupBadges}
                        </span>
                      )}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="space-y-1 pl-1">
                      {group.items.map((item) => renderNavLink(item))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>

        <div
          className={`border-t border-amber-800/60 ${
            collapsed ? "lg:p-3" : "p-4"
          } space-y-2`}
        >
          <div className={`text-xs text-amber-200/80 px-1 ${collapsed ? "lg:hidden" : ""}`}>
            <div className="font-semibold text-white truncate">{user?.name}</div>
            <div className="truncate">{user?.email}</div>
          </div>
          <div
            className={`flex items-center gap-2 ${
              collapsed ? "lg:flex-col" : ""
            }`}
          >
            <Link
              href="/"
              title={collapsed ? t("Website") : undefined}
              aria-label={collapsed ? t("Website") : undefined}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-700/60 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-900/60 ${
                collapsed ? "w-full" : "flex-1"
              }`}
            >
              <Home className="h-3.5 w-3.5 shrink-0" />
              <span className={collapsed ? "lg:hidden" : ""}>{t("Website")}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? t("Sign Out") : undefined}
              aria-label={collapsed ? t("Sign Out") : undefined}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer ${
                collapsed ? "w-full" : "flex-1"
              }`}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className={collapsed ? "lg:hidden" : ""}>{t("Sign Out")}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md px-4 py-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-border bg-surface p-2 text-maroon"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-maroon truncate">
              {t(title)}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {user?.membership_number && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-surface border border-border px-3 py-1 text-xs font-semibold text-maroon">
                {t("ID: :number", { number: user.membership_number })}
              </span>
            )}
            <LanguageSwitcher variant="portal" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
      <FlashToaster />
    </div>
  );
}
