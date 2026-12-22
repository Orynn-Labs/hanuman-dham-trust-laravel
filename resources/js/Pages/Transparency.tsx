import { Head, Link, usePage } from "@inertiajs/react";
import { CheckCircle2, FileText, Heart, ShieldCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { Reveal, StaggerCard, StaggerGrid } from "@/Components/motion/Reveal";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function Transparency() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const identity = props.siteSettings?.trust_identity;
  const legal = props.siteSettings?.transparency_legal;
  const copy = props.siteSettings?.pages_copy?.transparency;

  const pan = legal?.pan || TRUST_INFO.legal.pan;
  const showPan = legal?.show_pan_publicly ?? TRUST_INFO.legal.showPanPublicly;
  const displayPan = showPan
    ? pan
    : `${pan.slice(0, 5)}••••${pan.slice(-1)}`;

  const registrations = legal?.registrations || TRUST_INFO.legal.registrations;
  const commitments = legal?.commitments || TRUST_INFO.legal.commitments;
  const validityPeriod = legal?.validity_period || TRUST_INFO.legal.validityPeriod;

  return (
    <AppLayout>
      <Head title={t("Transparency & Statutory Compliance")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {t(copy?.kicker || "Public Accountability")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {t(copy?.heading || "Transparency & Statutory Compliance")}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
              {copy?.subtitle
                ? t(copy.subtitle)
                : t(":name operates with complete legal and financial accountability. Below are our verified Income Tax Department registrations and governance commitments.", {
                    name: identity?.name || TRUST_INFO.name,
                  })}
            </p>
          </div>
        </Reveal>

        {/* Summary Legal Overview */}
        <Reveal delay={0.1}>
          <div className="mt-10 rounded-2xl border border-border bg-surface/80 p-6 sm:p-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("Registered Name")}
              </span>
              <p className="mt-1 font-serif text-base font-bold text-maroon">
                {t(identity?.name || TRUST_INFO.name)}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("Nature of Activities")}
              </span>
              <p className="mt-1 text-base font-semibold text-foreground">
                {t(legal?.nature_of_activities || TRUST_INFO.legal.natureOfActivities)}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("Trust PAN")}
              </span>
              <p className="mt-1 font-mono text-base font-semibold text-foreground">
                {displayPan}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("Approval Validity")}
              </span>
              <p className="mt-1 text-base font-semibold text-primary">
                {validityPeriod}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Registration Cards */}
        <section className="mt-12">
          <Reveal>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon mb-6">
              {t("Form No. 106 Orders & Registrations")}
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {registrations.map((reg) => (
              <StaggerCard key={reg.urn}>
                <div className="h-full rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-primary shrink-0">
                      <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-maroon">
                      {t(reg.form)}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold text-maroon">
                    {t(reg.title)}
                  </h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {t(reg.purpose)}
                  </p>

                  <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t("Unique Registration No. (URN)")}</dt>
                      <dd className="font-mono font-semibold text-foreground">
                        {reg.urn}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t("Document Identification No.")}</dt>
                      <dd className="font-mono font-medium text-foreground">
                        {reg.din}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t("Order Date")}</dt>
                      <dd className="font-medium text-foreground">{reg.date}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">{t("Tax Year Validity")}</dt>
                      <dd className="font-semibold text-primary">
                        {reg.validity}
                      </dd>
                    </div>
                  </dl>
                </div>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </section>

        {/* Commitments */}
        <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <Reveal className="flex-1 flex flex-col">
              <div className="flex-1 rounded-2xl border border-border bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-bold text-maroon mb-4">
                  {t("Statutory Conditions & Commitments")}
                </h2>
                <ul className="space-y-4">
                  {commitments.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-base text-muted"
                    >
                      <CheckCircle2
                        className="h-5 w-5 text-primary shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{t(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <Reveal delay={0.1} className="flex-1 flex flex-col">
              <div className="flex-1 rounded-2xl border border-border bg-surface/70 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <FileText
                    className="h-8 w-8 text-primary mb-4"
                    aria-hidden="true"
                  />
                  <h2 className="font-serif text-2xl font-bold text-maroon">
                    {t(legal?.annual_reports_heading || "Annual Reports & Audit Statements")}
                  </h2>
                  <p className="mt-3 text-sm text-muted leading-relaxed">
                    {legal?.annual_reports_body
                      ? t(legal.annual_reports_body)
                      : t("Audited annual financial statements and activity summaries for :period will be published here after each tax year closes, ensuring open access for devotees and donors.", {
                          period: validityPeriod,
                        })}
                  </p>
                </div>

                <div className="mt-8">
                  <Link
                    href="/donate"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    {t("Contribute With Confidence")}
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
