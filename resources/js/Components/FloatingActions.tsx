import { Link, usePage } from "@inertiajs/react";
import { MessageSquareWarning, UserPlus } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export function FloatingActions() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const whatsappUrl =
    props.siteSettings?.social_links?.whatsapp || "https://wa.me/919800000000";

  return (
    <>
      <div
        className="fixed bottom-4 left-4 z-[60] flex flex-col items-start gap-2 print:hidden sm:bottom-5 sm:left-5"
        aria-label={t("Quick Trust Actions")}
      >
        <Link
          href="/membership"
          className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-maroon px-4 py-2 text-xs font-semibold text-amber-50 shadow-lg shadow-maroon/25 transition-all hover:-translate-y-0.5 hover:bg-maroon-dark sm:px-5 sm:py-2.5 sm:text-sm"
        >
          <UserPlus className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
          <span>{t("Join Us")}</span>
        </Link>

        <Link
          href="/contact?interest=File+a+Complaint+%2F+Grievance"
          className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-primary px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:bg-primary-hover sm:px-5 sm:py-2.5 sm:text-sm"
        >
          <MessageSquareWarning className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>{t("File Complaint")}</span>
        </Link>
      </div>

      <div
        className="fixed bottom-4 right-4 z-[60] flex items-center print:hidden sm:bottom-5 sm:right-5"
        aria-label={t("WhatsApp Support")}
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("Chat on WhatsApp")}
          title={t("Chat with us on WhatsApp")}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#25D366] text-white shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 hover:bg-[#1ebe5d] sm:h-12 sm:w-12"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 fill-current sm:h-6 sm:w-6"
            aria-hidden="true"
          >
            <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.08c-.24.68-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.93-4.3-5.08-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
          </svg>
        </a>
      </div>
    </>
  );
}
