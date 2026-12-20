import { FormEvent, useState } from "react";
import { useForm, usePage } from "@inertiajs/react";
import { CheckCircle2, Send } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { useTranslation } from "@/i18n/useTranslation";

const INTEREST_OPTIONS = [
  "Volunteer for Seva / Bhandara",
  "Sponsor a Pooja / Annadan",
  "Donation Receipt Inquiry (u/s 354)",
  "File a Complaint / Grievance",
  "General Mandir Inquiry",
];

interface ContactFormProps {
  initialInterest?: string;
}

export function ContactForm({ initialInterest }: ContactFormProps) {
  const { props } = usePage<{ flash?: { success?: string } }>();
  const { t } = useTranslation();
  const [submittedVisible, setSubmittedVisible] = useState(false);

  const defaultInterest =
    initialInterest && INTEREST_OPTIONS.includes(initialInterest)
      ? initialInterest
      : "Volunteer for Seva / Bhandara";

  const { data, setData, post, processing, errors, reset } = useForm({
    name: "",
    phone: "",
    email: "",
    interest: defaultInterest,
    message: "",
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    post("/contact", {
      preserveScroll: true,
      onSuccess: () => {
        reset();
        setSubmittedVisible(true);
      },
    });
  };

  if (submittedVisible && props.flash?.success) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-amber-300 bg-surface p-8 text-center space-y-3"
      >
        <CheckCircle2
          className="h-10 w-10 text-primary mx-auto"
          aria-hidden="true"
        />
        <h3 className="font-serif text-2xl font-bold text-maroon">
          {t("Thank You for Reaching Out")}
        </h3>
        <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
          {props.flash.success} {t("For urgent Mandir coordination, you can also email")}{" "}
          <a
            href={`mailto:${TRUST_INFO.contact.email}`}
            className="font-semibold text-primary underline"
          >
            {TRUST_INFO.contact.email}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => setSubmittedVisible(false)}
          className="mt-2 inline-flex rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
        >
          {t("Send another message")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-5">
      <div className="flex-1 flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5"
          >
            {t("Full Name *")}
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={data.name}
            onChange={(e) => setData("name", e.target.value)}
            placeholder={t("Your name")}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-700">{errors.name}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5"
          >
            {t("Phone / WhatsApp")}
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={data.phone}
            onChange={(e) => setData("phone", e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5"
          >
            {t("Email Address *")}
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={data.email}
            onChange={(e) => setData("email", e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-700">{errors.email}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="contact-interest"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5"
          >
            {t("Purpose")}
          </label>
          <select
            id="contact-interest"
            value={data.interest}
            onChange={(e) => setData("interest", e.target.value)}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {INTEREST_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {t(option)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <label
          htmlFor="contact-message"
          className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5"
        >
          {t("Message *")}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={data.message}
          onChange={(e) => setData("message", e.target.value)}
          placeholder={t("How would you like to connect or volunteer with the Trust?")}
          className="w-full flex-1 min-h-[140px] rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-700">{errors.message}</p>
        )}
      </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={processing}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {processing ? t("Sending...") : t("Submit Inquiry")}
        </button>
      </div>
    </form>
  );
}
