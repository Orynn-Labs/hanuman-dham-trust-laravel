import { Link } from "@inertiajs/react";
import { Clock, Mail, MapPin, ShieldCheck } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { TrustEmblem } from "./TrustEmblem";

export function Footer() {
  return (
    <footer className="bg-maroon text-amber-50 border-t border-amber-900/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TrustEmblem className="h-11 w-11 shrink-0" />
              <div>
                <h2 className="font-serif text-lg font-bold text-white leading-snug">
                  {TRUST_INFO.name}
                </h2>
                <p className="font-devanagari text-xs text-amber-200/90">
                  {TRUST_INFO.hindiName}
                </p>
              </div>
            </div>
            <p className="text-sm text-amber-100/80 leading-relaxed">
              {TRUST_INFO.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-950/70 border border-amber-700/40 px-3 py-1.5 text-xs text-amber-200">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Reg. u/s 332(8) &amp; 354(4) • TY 2026-27 to 2028-29</span>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-amber-100/80">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About &amp; Trustees
                </Link>
              </li>
              <li>
                <Link
                  href="/programs"
                  className="hover:text-white transition-colors"
                >
                  Religious &amp; Charitable Seva
                </Link>
              </li>
              <li>
                <Link
                  href="/transparency"
                  className="hover:text-white transition-colors"
                >
                  Compliance &amp; Transparency
                </Link>
              </li>
              <li>
                <Link
                  href="/donate"
                  className="hover:text-white transition-colors"
                >
                  Support / Donate
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact &amp; Visit Mandir
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Daily Darshan &amp; Aarti
            </h3>
            <ul className="space-y-2.5 text-sm text-amber-100/80">
              {TRUST_INFO.darshanTimings.slice(0, 4).map((slot) => (
                <li key={slot.label} className="flex items-start gap-2">
                  <Clock
                    className="h-4 w-4 text-amber-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-amber-50 font-medium">
                      {slot.label}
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
              Registered Address
            </h3>
            <div className="space-y-3 text-sm text-amber-100/80">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 text-amber-400 mt-1 shrink-0"
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  {TRUST_INFO.address.street}, {TRUST_INFO.address.locality}
                  <br />
                  {TRUST_INFO.address.state}, {TRUST_INFO.address.country} -{" "}
                  {TRUST_INFO.address.postalCode}
                </address>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${TRUST_INFO.contact.email}`}
                  className="hover:text-white transition-colors"
                >
                  {TRUST_INFO.contact.email}
                </a>
              </div>
              <a
                href={TRUST_INFO.address.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs font-semibold text-amber-300 underline underline-offset-4 hover:text-white"
              >
                View Madhinath Location on Maps →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-amber-800/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-amber-200/75">
          <p>
            © {new Date().getFullYear()} {TRUST_INFO.name}. All rights reserved.
          </p>
          <p>
            Public Religious &amp; Charitable Trust • Bareilly, Uttar Pradesh
          </p>
        </div>
      </div>
    </footer>
  );
}
