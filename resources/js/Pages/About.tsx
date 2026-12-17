import { Head, Link } from "@inertiajs/react";
import { ArrowRight, Landmark, ShieldCheck, Users } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { APP_ASSETS } from "@/config/assets";
import { AppImage } from "@/Components/AppImage";
import { Reveal, StaggerCard, StaggerGrid } from "@/Components/motion/Reveal";

export default function About() {
  return (
    <AppLayout>
      <Head title="About the Trust & Governance" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              About the Trust
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              Rooted in Bhakti, Dedicated to Public Welfare
            </h1>
            <p className="font-devanagari mt-2 text-lg font-semibold text-primary">
              {TRUST_INFO.hindiName}
            </p>
            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed">
              Situated at <strong>{TRUST_INFO.address.full}</strong>,{" "}
              {TRUST_INFO.name} was established as a{" "}
              <strong>{TRUST_INFO.legal.natureOfActivities}</strong>{" "}
              organization. Our purpose unites sacred temple worship of Lord
              Shri Hanuman and Lord Shri Ram with inclusive, grass-roots
              charitable service for the people of Bareilly.
            </p>
          </div>
        </Reveal>

        {/* Widescreen Mandir Veranda Banner */}
        <Reveal delay={0.1}>
          <figure className="mt-10 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
            <div className="relative aspect-[16/9] max-h-[440px] w-full">
              <AppImage
                src={APP_ASSETS.banners.about.src}
                alt={APP_ASSETS.banners.about.alt}
                width={APP_ASSETS.banners.about.width}
                height={APP_ASSETS.banners.about.height}
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="px-6 py-3.5 text-xs sm:text-sm font-medium text-maroon bg-surface/90 border-t border-border">
              Sanctuary &amp; Courtyard Spirit • {TRUST_INFO.name}, Madhinath,
              Bareilly
            </figcaption>
          </figure>
        </Reveal>

        {/* Core Pillars */}
        <section className="mt-14">
          <Reveal>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon mb-6">
              Our Guiding Pillars
            </h2>
          </Reveal>
          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StaggerCard>
              <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs">
                <Landmark
                  className="h-8 w-8 text-primary mb-4"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-bold text-maroon">
                  Public Spiritual Sanctuary
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Maintaining daily Aarti, Sundarkand recitations, and sacred
                  festivals open to all devotees without private exclusivity.
                </p>
              </div>
            </StaggerCard>

            <StaggerCard>
              <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs">
                <Users
                  className="h-8 w-8 text-primary mb-4"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-bold text-maroon">
                  Inclusive Social Upliftment
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Serving food, educational kits, winter garments, and health
                  support across communities—including marginalized sections,
                  women, and children.
                </p>
              </div>
            </StaggerCard>

            <StaggerCard>
              <div className="h-full rounded-2xl border border-border bg-white p-6 shadow-xs">
                <ShieldCheck
                  className="h-8 w-8 text-primary mb-4"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-bold text-maroon">
                  Accountable Stewardship
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Operating in strict accordance with Income Tax statutory
                  conditions u/s 332(8) and 354(4), ensuring 100% alignment with
                  charitable objectives.
                </p>
              </div>
            </StaggerCard>
          </StaggerGrid>
        </section>

        {/* Trustees / Leadership */}
        <section className="mt-16">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
                  Trust Governance &amp; Seva Leadership
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Update these structured committee roles in{" "}
                  <code className="rounded bg-surface px-1.5 py-0.5 text-xs text-maroon">
                    resources/js/data/trust.ts
                  </code>{" "}
                  with official Trustee names and portraits.
                </p>
              </div>
              <Link
                href="/transparency"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                Statutory Compliance
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {TRUST_INFO.trustees.map((person) => (
              <StaggerCard key={person.name}>
                <div className="h-full rounded-2xl border border-border bg-surface/60 p-6">
                  <div className="h-12 w-12 rounded-full bg-maroon text-amber-100 flex items-center justify-center font-serif text-lg font-bold">
                    {person.name.charAt(0)}
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-maroon">
                    {person.name}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary mt-0.5">
                    {person.role}
                  </p>
                  <p className="mt-3 text-sm text-muted leading-relaxed">
                    {person.bio}
                  </p>
                </div>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </section>
      </div>
    </AppLayout>
  );
}
