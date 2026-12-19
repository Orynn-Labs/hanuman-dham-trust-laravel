import { Head, usePage } from "@inertiajs/react";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TRUST_INFO } from "@/data/trust";
import { APP_ASSETS } from "@/config/assets";
import { AppImage } from "@/Components/AppImage";
import { Reveal } from "@/Components/motion/Reveal";
import { ContactForm } from "@/Components/ContactForm";
import { SocialLinks } from "@/Components/SocialLinks";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface ContactPageProps {
  initialInterest?: string;
}

export default function Contact({ initialInterest }: ContactPageProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const branding = props.siteSettings?.branding_media;
  const identity = props.siteSettings?.trust_identity;
  const copy = props.siteSettings?.pages_copy?.contact;
  const mapLocation = props.siteSettings?.map_location;

  const directionsUrl =
    mapLocation?.directions_url || TRUST_INFO.address.mapsQueryUrl;
  const embedUrl =
    mapLocation?.embed_url ||
    "https://maps.google.com/maps?q=181%20Madhinath%2C%20Bareilly%2C%20Uttar%20Pradesh%20243001%2C%20India&t=&z=15&ie=UTF8&iwloc=&output=embed";

  return (
    <AppLayout>
      <Head title={t("Contact & Visit Mandir")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
        <Reveal>
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {copy?.kicker || t("Visit & Volunteer")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {copy?.heading || t("Connect With the Dham")}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
              {copy?.subtitle ||
                t("Whether you wish to visit for Darshan, join our volunteer seva team, or inquire about sponsoring a Bhandara or welfare drive, we welcome you warmly.")}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <Reveal className="flex-1 flex flex-col">
              <div className="flex-1 flex flex-col overflow-hidden rounded-3xl border border-border bg-surface/75">
                <div className="relative aspect-[16/9] w-full bg-surface shrink-0">
                  <AppImage
                    src={branding?.contact_banner_path || APP_ASSETS.banners.contact.src}
                    alt={branding?.contact_banner_alt || APP_ASSETS.banners.contact.alt}
                    width={APP_ASSETS.banners.contact.width}
                    height={APP_ASSETS.banners.contact.height}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-maroon">
                      {t("Mandir & Registered Office")}
                    </h2>
                    <div className="mt-4 space-y-4 text-sm text-foreground/90">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        <address className="not-italic leading-relaxed">
                          <strong>{identity?.name || TRUST_INFO.name}</strong>
                          <br />
                          {identity?.address_street || TRUST_INFO.address.street},{" "}
                          {identity?.address_locality || TRUST_INFO.address.locality}
                          <br />
                          {identity?.address_state || TRUST_INFO.address.state},{" "}
                          {identity?.address_country || TRUST_INFO.address.country} -{" "}
                          {identity?.address_postal_code || TRUST_INFO.address.postalCode}
                        </address>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <span>{identity?.phone || TRUST_INFO.contact.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <a
                          href={`mailto:${identity?.email || TRUST_INFO.contact.email}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {identity?.email || TRUST_INFO.contact.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <span>{identity?.office_hours || TRUST_INFO.contact.officeHours}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-5 border-t border-border">
                      <span className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2.5">
                        {t("Connect on Social Media")}
                      </span>
                      <SocialLinks />
                    </div>

                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white px-5 py-2.5 text-xs font-semibold text-maroon hover:border-primary/40 transition-colors"
                    >
                      {t("Open Location in Google Maps")}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <Reveal delay={0.1} className="flex-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
                <h2 className="font-serif text-2xl font-bold text-maroon mb-2">
                  {t("Volunteer or Send an Inquiry")}
                </h2>
                <p className="text-sm text-muted mb-6">
                  {t("Fill out the form below to connect with our seva coordinators. Automated confirmation & admin notification emails are sent on submission.")}
                </p>
                <ContactForm initialInterest={initialInterest} />
              </div>
            </Reveal>
          </div>
        </div>

        {/* Embedded Google Map */}
        <section className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs">
          <div className="px-6 py-4 bg-surface/70 border-b border-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-bold text-maroon">
                {t("Google Map Location")} — {identity?.address_locality || "Madhinath, Bareilly"}
              </h2>
              <p className="text-xs text-muted">
                {mapLocation?.landmark || identity?.address_full || TRUST_INFO.address.full}
              </p>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              {t("Get Directions")}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="h-[360px] w-full bg-surface">
            <iframe
              src={embedUrl}
              title="Shri Rameshwar Hanuman Dham Mandir Location Map"
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
