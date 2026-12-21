import { Link, usePage } from "@inertiajs/react";
import { Clock, Mail, MapPin, ShieldCheck } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { TrustEmblem } from "./TrustEmblem";
import { SocialLinks } from "./SocialLinks";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export function Footer() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const identity = props.siteSettings?.trust_identity;
  const legal = props.siteSettings?.transparency_legal;
  const mapDirections =
    props.siteSettings?.map_location?.directions_url ||
    TRUST_INFO.address.mapsQueryUrl;
  const darshanSlots = identity?.darshan_timings || TRUST_INFO.darshanTimings;

  return (
    <footer className="bg-maroon text-amber-50 border-t border-amber-900/40">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pb-20 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TrustEmblem className="h-11 w-11 shrink-0" />
              <div>
                <h2 className="font-serif text-lg font-bold text-white leading-snug">
                  {identity?.name || TRUST_INFO.name}
                </h2>
                <p className="font-devanagari text-xs text-amber-200/90">
                  {identity?.hindi_name || TRUST_INFO.hindiName}
                </p>
              </div>
            </div>
            <p className="text-sm text-amber-100/80 leading-relaxed">
              {identity?.description || TRUST_INFO.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-950/70 border border-amber-700/40 px-3 py-1.5 text-xs text-amber-200">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                {t("Reg. u/s 332(8) & 354(4)")} •{" "}
                {legal?.validity_period || TRUST_INFO.legal.validityPeriod}
              </span>
            </div>
            <div className="pt-1">
              <span className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2">
                {t("Follow Us")}
              </span>
              <SocialLinks variant="dark" />
            </div>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              {t("Explore & Community")}
            </h3>
            <ul className="space-y-2 text-sm text-amber-100/80">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {t("About Us, Objectives & Team")}
                </Link>
              </li>
              <li>
                <Link href="/activities" className="hover:text-white transition-colors">
                  {t("Latest & Recent Activities")}
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition-colors">
                  {t("Upcoming Events")}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  {t("Photo Gallery")}
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-white transition-colors">
                  {t("YouTube Videos")}
                </Link>
              </li>
              <li>
                <Link href="/news-room" className="hover:text-white transition-colors">
                  {t("News Room & Press Notes")}
                </Link>
              </li>
              <li>
                <Link href="/donors" className="hover:text-white transition-colors">
                  {t("List of Donors")}
                </Link>
              </li>
              <li>
                <Link href="/complain" className="hover:text-white transition-colors">
                  {t("File a Complaint")}
                </Link>
              </li>
              <li>
                <Link href="/complain-status" className="hover:text-white transition-colors">
                  {t("Track Complaint Status")}
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-white transition-colors">
                  {t("Membership Application Form")}
                </Link>
              </li>
              <li>
                <Link href="/user-renewal" className="hover:text-white transition-colors">
                  {t("Membership Renewal")}
                </Link>
              </li>
              <li>
                <Link href="/member-verification" className="hover:text-white transition-colors">
                  {t("Member Verification")}
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-white transition-colors">
                  {t("Support / Donate Online")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              {t("Daily Darshan & Aarti")}
            </h3>
            <ul className="space-y-2.5 text-sm text-amber-100/80">
              {darshanSlots.slice(0, 4).map((slot) => (
                <li key={slot.label} className="flex items-start gap-2">
                  <Clock
                    className="h-4 w-4 text-amber-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-amber-50 font-medium">
                      {t(slot.label)}
                    </span>
                    <span className="text-xs text-amber-200/75">
                      {slot.time}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              {t("Registered Address")}
            </h3>
            <div className="space-y-3 text-sm text-amber-100/80">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 text-amber-400 mt-1 shrink-0"
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  {identity?.address_street || TRUST_INFO.address.street},{" "}
                  {identity?.address_locality || TRUST_INFO.address.locality}
                  <br />
                  {identity?.address_state || TRUST_INFO.address.state},{" "}
                  {identity?.address_country || TRUST_INFO.address.country} -{" "}
                  {identity?.address_postal_code || TRUST_INFO.address.postalCode}
                </address>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${identity?.email || TRUST_INFO.contact.email}`}
                  className="hover:text-white transition-colors"
                >
                  {identity?.email || TRUST_INFO.contact.email}
                </a>
              </div>
              <a
                href={mapDirections}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs font-semibold text-amber-300 underline underline-offset-4 hover:text-white"
              >
                {t("View Madhinath Location on Google Maps →")}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-amber-800/50 pt-6 flex flex-col gap-4 text-xs text-amber-200/75">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3">
            <p>
              © {new Date().getFullYear()} {identity?.name || TRUST_INFO.name}. {t("All rights reserved.")}
            </p>
            <nav
              aria-label={t("Legal Policies")}
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-amber-100/85"
            >
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
                {t("Terms & Conditions")}
              </Link>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                {t("Privacy Policy")}
              </Link>
              <Link href="/refund-policy" className="hover:text-white transition-colors">
                {t("Refund Policy")}
              </Link>
              <Link href="/disclaimer" className="hover:text-white transition-colors">
                {t("Disclaimer")}
              </Link>
            </nav>
          </div>
          <p className="text-center sm:text-left text-amber-200/70">
            {t("Public Religious & Charitable Trust • Bareilly, Uttar Pradesh")}
          </p>
        </div>
      </div>
    </footer>
  );
}
