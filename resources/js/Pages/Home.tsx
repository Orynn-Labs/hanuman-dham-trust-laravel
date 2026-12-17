import { Head, Link } from "@inertiajs/react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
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

export default function Home() {
  return (
    <AppLayout>
      <Head title="Madhinath, Bareilly" />

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden border-b border-border bg-hero-bg">
        <AppImage
          src={APP_ASSETS.banners.hero.src}
          alt={APP_ASSETS.banners.hero.alt}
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
                  <span>{TRUST_INFO.address.full}</span>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="font-devanagari text-lg sm:text-xl font-semibold text-amber-300">
                  {TRUST_INFO.hindiName}
                </p>
                <h1 className="mt-2 font-serif text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.15]">
                  Devotion in Action.{" "}
                  <span className="text-amber-400">Service to Humanity.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="max-w-2xl text-base sm:text-lg text-amber-50/90 leading-relaxed">
                  <strong className="text-white">{TRUST_INFO.name}</strong> is
                  a registered{" "}
                  <span className="text-amber-200 font-medium">
                    Public Religious and Charitable Trust
                  </span>{" "}
                  in Madhinath, Bareilly—uniting daily Mandir Nityaseva with
                  compassionate Annadan, Gau Seva, education, and community
                  welfare.
                </p>
              </Reveal>

              <Reveal delay={0.22}>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-7 py-3.5 text-sm sm:text-base font-bold text-stone-950 shadow-lg transition-all hover:bg-amber-400 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-hero-bg"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    Support a Seva
                  </Link>
                  <Link
                    href="/programs"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-white/10 backdrop-blur-sm px-7 py-3.5 text-sm sm:text-base font-semibold text-white transition-all hover:bg-white/20"
                  >
                    Explore Programs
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
                        Mandir Timings (Bareilly)
                      </span>
                      <h2 className="font-serif text-xl font-bold text-maroon">
                        Daily Darshan &amp; Aarti
                      </h2>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {TRUST_INFO.darshanTimings.map((slot) => (
                      <li
                        key={slot.label}
                        className="flex items-center justify-between gap-4 rounded-xl bg-surface/80 px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-foreground flex items-center gap-2">
                          <CalendarClock
                            className="h-4 w-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          {slot.label}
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
                        Tax-Exempt Charitable Status
                      </span>
                      Registered u/s <strong>332(8)</strong> &amp; approved u/s{" "}
                      <strong>354(4)</strong> (Form No. 106, valid{" "}
                      {TRUST_INFO.legal.validityPeriod}).{" "}
                      <Link
                        href="/transparency"
                        className="font-semibold text-primary underline underline-offset-2"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Credibility Strip */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs sm:text-sm text-maroon font-medium">
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Public Religious &amp; Charitable Trust</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Reg. u/s 332(8) • Form No. 106</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Donor Approval u/s 354(4)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>100% Dedicated to Public Objects</span>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Impact Metrics */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Community Impact
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon">
              Serving Faith &amp; Society Every Day
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base">
              Through transparent stewardship and community participation in
              Madhinath, Bareilly, every offering nurtures both spiritual life
              and human dignity.
            </p>
          </div>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_INFO.impactMetrics.map((metric) => (
            <StaggerCard key={metric.label}>
              <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-md">
                <div className="font-serif text-3xl sm:text-4xl font-bold text-primary">
                  <CountUp target={metric.value} suffix={metric.suffix} />
                </div>
                <h3 className="mt-2 font-semibold text-maroon text-base">
                  {metric.label}
                </h3>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">
                  {metric.detail}
                </p>
              </div>
            </StaggerCard>
          ))}
        </StaggerGrid>
      </section>

      {/* Featured Programs with Visuals */}
      <section className="bg-surface/60 border-y border-border py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Our Initiatives
                </span>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-maroon">
                  Religious Seva &amp; Charitable Welfare
                </h2>
                <p className="mt-3 text-muted text-sm sm:text-base">
                  Explore how the Trust serves devotees and underserved families
                  across Bareilly through daily worship and structured welfare.
                </p>
              </div>
              <Link
                href="/programs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover shrink-0"
              >
                View all programs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PROGRAMS.map((program) => (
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
                        {program.category}
                      </span>
                    </div>

                    <div className="p-6 pb-0">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary shrink-0">
                          <ProgramIcon
                            name={program.iconName}
                            className="w-5 h-5"
                          />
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
                      Suggested Seva: ₹
                      {program.suggestedSevaInr.toLocaleString("en-IN")}
                    </span>
                    <Link
                      href={`/programs/${program.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
                    >
                      Learn more
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Transparency & Volunteer Callout */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl bg-maroon text-amber-50 p-8 sm:p-12 lg:p-14 shadow-xl relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/15 blur-2xl"
            />
            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-950/70 border border-amber-700/40 px-3.5 py-1 text-xs font-semibold text-amber-200">
                  <ShieldCheck
                    className="h-4 w-4 text-amber-400"
                    aria-hidden="true"
                  />
                  Verified Statutory Compliance • Bareilly, U.P.
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
                  Join Our Mission of Faith, Food &amp; Community Care
                </h2>
                <p className="text-sm sm:text-base text-amber-100/85 max-w-2xl leading-relaxed">
                  Every contribution and volunteer hour directly strengthens
                  public religious worship and charitable outreach in Madhinath,
                  Bareilly—backed by Form No. 106 registration and transparent
                  accounting.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  href="/donate"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-bold text-stone-950 shadow-md transition-all hover:bg-amber-400"
                >
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  Make a Donation
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/40 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Volunteer With Us
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </AppLayout>
  );
}
