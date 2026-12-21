import { useEffect, ReactNode, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
  Award,
  Bell,
  Calendar,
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
  Quote,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
  X,
  Activity,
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

export function PortalLayout({ children, portal, title }: PortalLayoutProps) {
  const { url, props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = props.auth?.user;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const memberLinks: NavItem[] = [
    { href: "/member", label: "Overview", icon: LayoutDashboard },
    { href: "/member/id-card", label: "Ready-Made ID Card", icon: IdCard },
    { href: "/member/appointment-letters", label: "Appointment Letters", icon: FileBadge2 },
    { href: "/member/certificates", label: "My Certificates", icon: Award },
    {
      href: "/member/notices",
      label: "Notices",
      icon: Bell,
      badge: user?.unread_notices_count || 0,
    },
    { href: "/member/donations", label: "My Donation Receipts", icon: FileText },
    { href: "/member/profile", label: "My Profile", icon: Users },
  ];

  const adminLinks: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/membership-applications", label: "Membership Forms", icon: UserCheck },
    { href: "/admin/renewals", label: "Member Renewals", icon: RefreshCw },
    { href: "/admin/members", label: "Members & ID Cards", icon: IdCard },
    { href: "/admin/appointment-letters", label: "Appointment Letters", icon: FileBadge2 },
    { href: "/admin/certificates", label: "Certificates", icon: Award },
    { href: "/admin/donations", label: "Donations & Cash Receipts", icon: HeartHandshake },
    { href: "/admin/reports", label: "Financial Reports", icon: FileText },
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
    { href: "/admin/inquiries", label: "Contact Inquiries", icon: MessageSquare },
    { href: "/admin/grievances", label: "Complaints & Grievances", icon: MessageSquareWarning },
    { href: "/admin/email-logs", label: "Email Action Logs", icon: Mail },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldCheck },
  ];

  const links = portal === "admin" ? adminLinks : memberLinks;
  const currentPath = url.split("?")[0].replace(/\/+$/, "") || "/";

  const handleLogout = () => {
    router.post("/logout");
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
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-maroon text-amber-50 flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-800/60">
          <Link href="/" className="flex items-center gap-3">
            <TrustEmblem className="h-10 w-10 shrink-0" />
            <div>
              <span className="block font-serif text-sm font-bold text-white leading-tight">
                Hanuman Dham Trust
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                <ShieldCheck className="h-3 w-3" />
                {portal === "admin" ? t("Admin Console") : t("Member Portal")}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-amber-200 hover:bg-amber-900/50"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === `/${portal}`
                ? currentPath === item.href
                : currentPath === item.href || currentPath.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-amber-500 text-stone-950 font-semibold shadow-xs"
                    : "text-amber-100/85 hover:bg-amber-900/60 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(item.label)}
                </span>
                {"badge" in item && Number(item.badge) > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-amber-800/60 p-4 space-y-2">
          <div className="text-xs text-amber-200/80 px-1">
            <div className="font-semibold text-white truncate">{user?.name}</div>
            <div className="truncate">{user?.email}</div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-700/60 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-900/60"
            >
              <Home className="h-3.5 w-3.5" />
              {t("Website")}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t("Sign Out")}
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
