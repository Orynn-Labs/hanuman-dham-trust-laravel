import { Head, Link, usePage } from "@inertiajs/react";
import {
  ArrowRight,
  Bell,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Heart,
  Image as ImageIcon,
  MapPin,
  Play,
  Quote,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { APP_ASSETS } from "@/config/assets";
import { PROGRAMS } from "@/data/programs";
import { AppImage } from "@/Components/AppImage";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { ProgramIcon } from "@/Components/ProgramIcon";
import { Reveal, StaggerCard, StaggerGrid } from "@/Components/motion/Reveal";
import { CountUp } from "@/Components/motion/CountUp";
import { useTranslation } from "@/i18n/useTranslation";
import type {
  ActivityItem,
  DonorItem,
  EventItem,
  GalleryItem,
  NoticeItem,
  SharedPageProps,
  SiteSettingsMap,
  TestimonialItem,
  VideoItem,
} from "@/types/trust";

interface HomeProps {
  aboutNgo: SiteSettingsMap["about_ngo"];
  presidentMessage: SiteSettingsMap["president_message"];
  objectives: SiteSettingsMap["objectives"];
  latestActivity: ActivityItem | null;
  recentActivities: ActivityItem[];
  upcomingEvents: EventItem[];
  featuredGallery: GalleryItem[];
  featuredVideos: VideoItem[];
  testimonials: TestimonialItem[];
  recentDonors: DonorItem[];
  publicNotices: NoticeItem[];
}

export default function Home({
  aboutNgo,
  presidentMessage,
  objectives,
  latestActivity,
  recentActivities,
  upcomingEvents,
  featuredGallery,
  featuredVideos,
  testimonials,
  recentDonors,
  publicNotices,
}: HomeProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const settings = props.siteSettings;
  const branding = settings?.branding_media;
  const identity = settings?.trust_identity;
  const home = settings?.home_page;
  const legal = settings?.transparency_legal;
  const mapLocation = settings?.map_location;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;

  const darshanSlots = identity?.darshan_timings || TRUST_INFO.darshanTimings;
  const credibilityBadges = identity?.credibility_badges || [
    "Public Religious & Charitable Trust",
    "Reg. u/s 332(8) • Form No. 106",
    "Donor Approval u/s 354(4)",
    "100% Dedicated to Public Objects",
  ];
  const impactMetrics = home?.impact_metrics || TRUST_INFO.impactMetrics;

  return (
    <AppLayout>
      <Head title={`${identity?.address_locality || "Madhinath"}, ${identity?.address_state || "Bareilly"}`} />

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden border-b border-border bg-hero-bg">
        <AppImage
          src={branding?.hero_banner_path || APP_ASSETS.banners.hero.src}
          alt={branding?.hero_banner_alt || APP_ASSETS.banners.hero.alt}
          width={APP_ASSETS.banners.hero.width}
          height={APP_ASSETS.banners.hero.height}
          priority
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-hero-overlay" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <Reveal delay={0.05}>
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-black/35 backdrop-blur-sm px-4 py-1.5 text-xs sm:text-sm font-medium text-amber-100 shadow-xs">
                  <MapPin
                    className="h-4 w-4 text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(identity?.address_full || TRUST_INFO.address.full)}</span>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="font-devanagari text-lg sm:text-xl font-semibold text-amber-300">
                  {identity?.hindi_name || TRUST_INFO.hindiName}
                </p>
                <h1 className="mt-2 font-serif text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.15]">
                  {t(home?.hero_headline_prefix || "Devotion in Action.")}{" "}
                  <span className="text-amber-400">
                    {t(home?.hero_headline_highlight || "Service to Humanity.")}
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="max-w-2xl text-base sm:text-lg text-amber-50/90 leading-relaxed">
                  {pick(aboutNgo?.intro, aboutNgo?.intro_hi) || (
                    <>
                      <strong className="text-white">{TRUST_INFO.name}</strong> is a registered{" "}
                      <span className="text-amber-200 font-medium">
                        Public Religious and Charitable Trust
                      </span>{" "}
                      in Madhinath, Bareilly—uniting daily Mandir Nityaseva with compassionate Annadan, Gau Seva, education, and community welfare.
                    </>
                  )}
                </p>
              </Reveal>

              <Reveal delay={0.22}>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm sm:text-base font-bold text-stone-950 shadow-lg transition-all hover:bg-amber-400 hover:-translate-y-0.5"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    {t(home?.hero_primary_cta || "Support a Seva")}
                  </Link>
                  <Link
                    href="/membership"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-base font-semibold text-white transition-all hover:bg-white/20"
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    {t(home?.hero_secondary_cta || "Apply for Membership")}
                  </Link>
                  <Link
                    href="/programs"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-black/25 px-5 py-3.5 text-sm font-semibold text-amber-100 transition-all hover:bg-white/15"
                  >
                    {t(home?.hero_tertiary_cta || "Explore Programs")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Right Column: Darshan & Statutory Trust Card */}
            <div className="lg:col-span-5">
              <Reveal delay={0.18} yOffset={24}>
                <div className="rounded-2xl border border-amber-200/60 bg-background/95 backdrop-blur-md p-6 sm:p-8 shadow-2xl">
                  <div className="flex items-center gap-4 pb-5 border-b border-border">
                    <TrustEmblem className="h-14 w-14 shrink-0" />
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                        {t("Mandir Timings")} ({identity?.address_locality || "Bareilly"})
                      </span>
                      <h2 className="font-serif text-xl font-bold text-maroon">
                        {t("Daily Darshan & Aarti")}
                      </h2>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {darshanSlots.map((slot) => (
                      <li
                        key={slot.label}
                        className="flex items-center justify-between gap-4 rounded-xl bg-surface/80 px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-foreground flex items-center gap-2">
                          <CalendarClock
                            className="h-4 w-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          {t(slot.label)}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-maroon whitespace-nowrap">
                          {slot.time}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200/80 p-4 flex items-start gap-3">
                    <ShieldCheck
                      className="h-5 w-5 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-xs text-muted leading-relaxed">
                      <span className="block font-semibold text-maroon">
                        {t("Tax-Exempt Charitable Status")}
                      </span>
                      {t("Registered u/s 332(8) & approved u/s 354(4) (Form No. 106, valid")} {" "}
                      {legal?.validity_period || TRUST_INFO.legal.validityPeriod}).{" "}
                      <Link
                        href="/transparency"
                        className="font-semibold text-primary underline underline-offset-2"
                      >
                        {t("View details")}
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Public Notices Strip (if any) */}
      {publicNotices.length > 0 && (
        <section className="bg-amber-50 border-b border-amber-200">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-maroon">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                <Bell className="h-3 w-3" />
                {t("Notice")}
              </span>
              <span className="font-semibold">{pick(publicNotices[0].title, publicNotices[0].title_hi)}</span>
            </div>
            <Link
              href="/member/login"
              className="text-xs font-semibold text-primary hover:underline"
            >
              {t("Members: View All Notices →")}
            </Link>
          </div>
        </section>
      )}

      {/* Credibility Strip */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs sm:text-sm text-maroon font-medium">
            {credibilityBadges.map((badge) => (
              <div key={badge} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>{t(badge)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About NGO + President's Message + Our Objectives */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {pick(aboutNgo?.kicker, aboutNgo?.kicker_hi) || t("About Our NGO & Trust")}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-maroon leading-tight">
              {pick(aboutNgo?.headline, aboutNgo?.headline_hi)}
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {pick(aboutNgo?.intro, aboutNgo?.intro_hi)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-border bg-surface/60 p-4">
                <h3 className="font-serif text-base font-bold text-maroon">{t("Our Mission")}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed">
                  {pick(aboutNgo?.mission, aboutNgo?.mission_hi)}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface/60 p-4">
                <h3 className="font-serif text-base font-bold text-maroon">{t("Our Vision")}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed">
                  {pick(aboutNgo?.vision, aboutNgo?.vision_hi)}
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                {t("Read full About Us, Objectives & Management Team")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* President's Message Card */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 flex flex-col justify-center rounded-3xl border border-amber-300/70 bg-surface/80 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-4">
                <img
                  src={presidentMessage?.photo_path || "/images/trust-logo.jpg"}
                  alt={presidentMessage?.name || "Trust President"}
                  className="h-16 w-16 rounded-2xl object-cover border-2 border-primary shrink-0"
                />
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">
                    {t("President's Message")}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-maroon">
                    {pick(presidentMessage?.name, presidentMessage?.name_hi)}
                  </h3>
                  <p className="text-xs text-muted">{pick(presidentMessage?.title, presidentMessage?.title_hi)}</p>
                </div>
              </div>
              <h4 className="mt-5 font-serif text-lg font-bold text-maroon">
                “{pick(presidentMessage?.headline, presidentMessage?.headline_hi)}”
              </h4>
              <p className="mt-2 text-sm text-foreground/85 leading-relaxed">
                {pick(presidentMessage?.message, presidentMessage?.message_hi)}
              </p>
            </div>
          </div>
        </div>

        {/* Our Objectives Preview */}
        <div className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {t("Our Objectives")}
              </span>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-maroon">
                {t("Core Commitments of the Trust")}
              </h2>
            </div>
            <Link
              href="/about#objectives"
              className="text-sm font-semibold text-primary hover:underline"
            >
              {t("View all objectives →")}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(objectives || []).slice(0, 6).map((obj, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border/80 bg-surface/40 p-4 flex items-start gap-3"
              >
                <Target className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-sm font-bold text-maroon">
                    {pick(t(obj.title), obj.title_hi)}
                  </h3>
                  <p className="mt-1 text-xs text-muted leading-relaxed">
                    {pick(t(obj.description), obj.description_hi)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Impact Metrics */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t(home?.impact_kicker || "Community Impact")}
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon">
              {t(home?.impact_heading || "Serving Faith & Society Every Day")}
            </h2>
          </div>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {impactMetrics.map((metric) => (
            <StaggerCard key={metric.label}>
              <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-md">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-primary">
                  <CountUp target={metric.value} suffix={metric.suffix} />
                </div>
                <h3 className="mt-2 font-semibold text-maroon text-base">
                  {t(metric.label)}
                </h3>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">
                  {t(metric.detail)}
                </p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>

      {/* Latest Activity & Recent Activities */}
      {(latestActivity || recentActivities.length > 0) && (
        <section className="bg-surface/60 border-y border-border py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Ground Impact Updates")}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-maroon">
                  {t("Latest & Recent Activities")}
                </h2>
              </div>
              <Link
                href="/activities"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                {t("Explore all activities")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {latestActivity && (
                <div className="lg:col-span-6 rounded-3xl border border-border bg-white overflow-hidden shadow-sm flex flex-col">
                  <div className="relative h-60 sm:h-64 bg-surface">
                    <img
                      src={latestActivity.image_path || "/images/hero-mandir-banner.jpg"}
                      alt={latestActivity.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow">
                      <Sparkles className="h-3.5 w-3.5" />
                      {t("Latest Activity")}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-primary">
                        {t(latestActivity.category)} •{" "}
                        {new Date(latestActivity.activity_date).toLocaleDateString(dateLocale, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <h3 className="mt-2 font-serif text-2xl font-bold text-maroon">
                        {pick(t(latestActivity.title), latestActivity.title_hi)}
                      </h3>
                      <p className="mt-2 text-sm text-muted leading-relaxed">
                        {pick(t(latestActivity.summary), latestActivity.summary_hi)}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                      <span className="text-xs text-muted">
                        {pick(t(latestActivity.location || "Madhinath, Bareilly"), latestActivity.location_hi)}
                      </span>
                      <Link
                        href={`/activities/${latestActivity.slug}`}
                        className="text-sm font-semibold text-primary hover:underline"
                      >
                        {t("Read story →")}
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-serif text-lg font-bold text-maroon">
                  {t("Recent Activities")}
                </h3>
                {recentActivities.map((act) => (
                  <Link
                    key={act.id}
                    href={`/activities/${act.slug}`}
                    className="flex gap-4 rounded-2xl border border-border bg-white p-4 hover:border-primary/50 hover:shadow-sm transition-all"
                  >
                    <img
                      src={act.image_path || "/images/hero-mandir-banner.jpg"}
                      alt={act.title}
                      className="h-20 w-24 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        {t(act.category)} •{" "}
                        {new Date(act.activity_date).toLocaleDateString(dateLocale, {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                      <h4 className="font-serif text-base font-bold text-maroon truncate">
                        {pick(t(act.title), act.title_hi)}
                      </h4>
                      <p className="mt-1 text-xs text-muted line-clamp-2">
                        {pick(t(act.summary), act.summary_hi)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Programs with Visuals */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t(home?.programs_kicker || "Our Initiatives")}
                </span>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon">
                  {t(home?.programs_heading || "Religious Seva & Charitable Welfare")}
                </h2>
              </div>
              <Link
                href="/programs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover shrink-0"
              >
                {t("View all programs")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {programList.map((program) => (
              <StaggerCard key={program.slug}>
                <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                      <AppImage
                        src={program.image}
                        alt={program.imageAlt}
                        width={880}
                        height={660}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-background/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-maroon shadow-xs">
                        {t(program.category)}
                      </span>
                    </div>

                    <div className="p-6 pb-0">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary shrink-0">
                          <ProgramIcon name={program.iconName} className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-serif text-lg font-bold text-maroon group-hover:text-primary transition-colors leading-snug">
                            {program.title}
                          </h3>
                          <p className="font-devanagari text-xs font-medium text-primary/90">
                            {program.hindiTitle}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-muted leading-relaxed">
                        {program.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-4 mt-4 border-t border-border/70 flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">
                      {t("Suggested Seva:")} ₹{program.suggestedSevaInr.toLocaleString("en-IN")}
                    </span>
                    <Link
                      href={`/programs/${program.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
                    >
                      {t("Learn more")}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <section className="bg-surface/60 border-y border-border py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Mark Your Calendar")}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-maroon">
                  {t("Upcoming Mandir & Seva Events")}
                </h2>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                {t("View all events")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-border bg-white overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-surface">
                      <img
                        src={ev.banner_path || "/images/program-mahotsav.jpg"}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-maroon/90 px-3 py-1 text-xs font-semibold text-amber-200">
                        {ev.category}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs font-bold text-primary">
                        <Calendar className="h-4 w-4" />
                        {new Date(ev.event_date).toLocaleDateString(dateLocale, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                        {ev.start_time ? ` • ${ev.start_time}` : ""}
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-bold text-maroon">
                        {pick(ev.title, ev.title_hi)}
                      </h3>
                      <p className="mt-2 text-sm text-muted leading-relaxed">
                        {pick(ev.summary, ev.summary_hi)}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-surface/50 border-t border-border text-xs text-maroon font-medium flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{ev.venue}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery & YouTube Videos */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        {featuredGallery.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Sacred Moments")}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-maroon">
                  {t("Photo Gallery")}
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <ImageIcon className="h-4 w-4" />
                {t("Open full gallery")}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {featuredGallery.map((item) => (
                <Link
                  key={item.id}
                  href="/gallery"
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <img
                    src={item.image_path}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3">
                    <p className="text-xs font-semibold text-white truncate">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {featuredVideos.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Darshan & Satsang")}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-maroon">
                  {t("YouTube Videos")}
                </h2>
              </div>
              <Link
                href="/videos"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <Play className="h-4 w-4" />
                {t("Watch all videos")}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {featuredVideos.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-2xl border border-border bg-white overflow-hidden shadow-xs"
                >
                  <div className="aspect-video bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${vid.youtube_id}`}
                      title={vid.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold text-primary">
                      {vid.category}
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold text-maroon">
                      {vid.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Testimonials & Recent Donors */}
      <section className="bg-surface/60 border-y border-border py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {testimonials.length > 0 && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Devotee Voices")}
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-maroon">
                  {t("Testimonials from Community & Members")}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {testimonials.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-border bg-white p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <Quote className="h-6 w-6 text-primary/60 mb-3" />
                      <p className="text-sm text-foreground/85 leading-relaxed italic">
                        “{pick(item.quote, item.quote_hi)}”
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-border">
                      <div className="font-serif text-sm font-bold text-maroon">
                        {pick(item.author_name, item.author_name_hi)}
                      </div>
                      {(item.role_or_city || item.role_or_city_hi) && (
                        <div className="text-xs text-muted">{pick(item.role_or_city, item.role_or_city_hi)}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentDonors.length > 0 && (
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">
                    {t("With Gratitude")}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-maroon">
                    {t("Recent Verified Donors")}
                  </h2>
                </div>
                <Link
                  href="/donors"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  {t("View full List of Donors →")}
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {recentDonors.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-border/80 bg-surface/50 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-maroon truncate">
                        {d.donor_name}
                      </div>
                      <div className="text-xs text-muted truncate">
                        {d.cause}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-serif text-sm font-bold text-primary">
                        {d.amount !== null ? `₹${d.amount.toLocaleString("en-IN")}` : "Seva"}
                      </div>
                      <div className="text-[11px] text-muted">{d.donated_at}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Google Map Location & Volunteer Callout */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        {mapLocation?.embed_url && (
          <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {t("Visit the Mandir")}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
                {t("Find Us in")} {identity?.address_locality || "Madhinath, Bareilly"}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {mapLocation.label}. {mapLocation.landmark}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={mapLocation.directions_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  <MapPin className="h-4 w-4" />
                  {t("Open Google Maps")}
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-maroon hover:bg-surface-strong"
                >
                  {t("Contact & Inquiry")}
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 min-h-[280px] bg-surface">
              <iframe
                src={mapLocation.embed_url}
                title="Shri Rameshwar Hanuman Dham Mandir Trust Google Map"
                className="h-full w-full min-h-[280px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}

        <Reveal>
          <div className="rounded-3xl bg-maroon text-amber-50 p-8 sm:p-12 lg:p-14 shadow-xl relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/15 blur-2xl"
            />
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-950/70 border border-amber-700/40 px-3.5 py-1 text-xs font-semibold text-amber-200">
                  <ShieldCheck className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  {t(home?.cta_badge || "Verified Statutory Compliance • Bareilly, U.P.")}
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
                  {t(home?.cta_heading || "Join Our Mission of Faith, Food & Community Care")}
                </h2>
                <p className="text-sm sm:text-base text-amber-100/85 max-w-2xl leading-relaxed">
                  {home?.cta_description}
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  href="/donate"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-bold text-stone-950 shadow-md transition-all hover:bg-amber-400"
                >
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  {t("Make a Donation")}
                </Link>
                <Link
                  href="/membership"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/40 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {t("Become a Member")}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </AppLayout>
  );
}
