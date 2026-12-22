import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowRight, Landmark, ShieldCheck, Target, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { APP_ASSETS } from "@/config/assets";
import { AppImage } from "@/Components/AppImage";
import { Reveal, StaggerCard, StaggerGrid } from "@/Components/motion/Reveal";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, SiteSettingsMap, TeamMemberItem } from "@/types/trust";

interface AboutProps {
  aboutNgo: SiteSettingsMap["about_ngo"];
  presidentMessage: SiteSettingsMap["president_message"];
  objectives: SiteSettingsMap["objectives"];
  teamMembers: TeamMemberItem[];
}

const PILLAR_ICONS = [Landmark, Users, ShieldCheck];

export default function About({
  aboutNgo,
  presidentMessage,
  objectives,
  teamMembers,
}: AboutProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, pick } = useTranslation();
  const branding = props.siteSettings?.branding_media;
  const identity = props.siteSettings?.trust_identity;
  const pillars = aboutNgo?.pillars || [
    {
      title: "Public Spiritual Sanctuary",
      description:
        "Maintaining daily Aarti, Sundarkand recitations, and sacred festivals open to all devotees without private exclusivity.",
    },
    {
      title: "Inclusive Social Upliftment",
      description:
        "Serving food, educational kits, winter garments, and health support across communities—including marginalized sections, women, and children.",
    },
    {
      title: "Accountable Stewardship",
      description:
        "Operating in strict accordance with Income Tax statutory conditions u/s 332(8) and 354(4), ensuring 100% alignment with charitable objectives.",
    },
  ];

  return (
    <AppLayout>
      <Head title={t("About Us, Objectives & Management Team")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {pick(aboutNgo?.kicker, aboutNgo?.kicker_hi) || t("About Us & About NGO")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {pick(aboutNgo?.headline, aboutNgo?.headline_hi) || t("Rooted in Bhakti, Dedicated to Public Welfare")}
            </h1>
            <p className="font-devanagari mt-2 text-lg font-semibold text-primary">
              {identity?.hindi_name || TRUST_INFO.hindiName}
            </p>
            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed">
              {pick(aboutNgo?.intro, aboutNgo?.intro_hi)}
            </p>
          </div>
        </Reveal>

        {/* Widescreen Mandir Veranda Banner */}
        <Reveal delay={0.1}>
          <figure className="mt-10 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
            <div className="relative aspect-[16/9] max-h-[440px] w-full">
              <AppImage
                src={branding?.about_banner_path || APP_ASSETS.banners.about.src}
                alt={branding?.about_banner_alt || APP_ASSETS.banners.about.alt}
                width={APP_ASSETS.banners.about.width}
                height={APP_ASSETS.banners.about.height}
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="px-6 py-3.5 text-xs sm:text-sm font-medium text-maroon bg-surface/90 border-t border-border">
              {pick(aboutNgo?.banner_caption, aboutNgo?.banner_caption_hi) ||
                `Sanctuary & Courtyard Spirit • ${identity?.name || TRUST_INFO.name}, Madhinath, Bareilly`}
            </figcaption>
          </figure>
        </Reveal>

        {/* Mission & Vision */}
        <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-border bg-white p-7 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t("Mission")}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-maroon">
              {t("Our Sacred Mission")}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
              {pick(aboutNgo?.mission, aboutNgo?.mission_hi)}
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-surface/70 p-7 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t("Vision")}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-maroon">
              {t("Our Long-Term Vision")}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
              {pick(aboutNgo?.vision, aboutNgo?.vision_hi)}
            </p>
          </div>
        </section>

        {/* President's Message */}
        <section
          id="president-message"
          className="mt-14 scroll-mt-24 rounded-3xl border border-amber-300/70 bg-white p-7 sm:p-10 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <img
                src={presidentMessage?.photo_path || "/images/trust-logo.jpg"}
                alt={presidentMessage?.name}
                className="h-44 w-44 rounded-3xl object-cover border-4 border-amber-200 shadow-md"
              />
              <h3 className="mt-4 font-serif text-xl font-bold text-maroon">
                {pick(presidentMessage?.name, presidentMessage?.name_hi)}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mt-1">
                {pick(presidentMessage?.title, presidentMessage?.title_hi)}
              </p>
            </div>
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {t("President's Message")}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
                “{pick(presidentMessage?.headline, presidentMessage?.headline_hi)}”
              </h2>
              <p className="text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line">
                {pick(presidentMessage?.message, presidentMessage?.message_hi)}
              </p>
            </div>
          </div>
        </section>

        {/* Our Objectives */}
        <section id="objectives" className="mt-16 scroll-mt-24">
          <Reveal>
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {t("Our Objectives")}
              </span>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-maroon">
                {t("Charitable & Religious Objectives")}
              </h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(objectives || []).map((obj, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-white p-6 shadow-xs flex items-start gap-3.5"
              >
                <div className="h-10 w-10 rounded-xl bg-surface text-primary flex items-center justify-center shrink-0">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-maroon">
                    {pick(t(obj.title), obj.title_hi)}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted leading-relaxed">
                    {pick(t(obj.description), obj.description_hi)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Pillars */}
        <section className="mt-14">
          <Reveal>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon mb-6">
              {t("Our Guiding Pillars")}
            </h2>
          </Reveal>
          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <StaggerCard key={pillar.title + idx}>
                  <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs">
                    <Icon className="h-8 w-8 text-primary mb-4" aria-hidden="true" />
                    <h3 className="font-serif text-xl font-bold text-maroon">
                      {pick(t(pillar.title), "title_hi" in pillar ? pillar.title_hi : undefined)}
                    </h3>
                    <p className="mt-2 text-sm text-muted leading-relaxed">
                      {pick(t(pillar.description), "description_hi" in pillar ? pillar.description_hi : undefined)}
                    </p>
                  </div>
                </StaggerCard>
              );
            })}
          </StaggerGrid>
        </section>

        {/* Management Team */}
        <section id="management-team" className="mt-16 scroll-mt-24">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {t("Governance & Office Bearers")}
                </span>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-maroon">
                  {t("Management Team & Board of Trustees")}
                </h2>
              </div>
              <Link
                href="/transparency"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                {t("Statutory Compliance")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((person) => (
              <StaggerCard key={person.id}>
                <div className="h-full rounded-2xl border border-border bg-surface/60 p-6 flex flex-col">
                  <img
                    src={person.photo_path || "/images/trust-logo.jpg"}
                    alt={person.name}
                    className="h-20 w-20 rounded-2xl object-cover border-2 border-primary/40"
                  />
                  <h3 className="mt-4 font-serif text-lg font-bold text-maroon">
                    {pick(t(person.name), person.name_hi)}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary mt-0.5">
                    {pick(t(person.designation), person.designation_hi)}
                  </p>
                  <span className="mt-1 inline-block w-fit rounded-full bg-white border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    {t(person.role_group)}
                  </span>
                  {(person.bio || person.bio_hi) && (
                    <p className="mt-3 text-sm text-muted leading-relaxed">
                      {pick(person.bio ? t(person.bio) : "", person.bio_hi)}
                    </p>
                  )}
                </div>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </section>
      </div>
    </AppLayout>
  );
}
