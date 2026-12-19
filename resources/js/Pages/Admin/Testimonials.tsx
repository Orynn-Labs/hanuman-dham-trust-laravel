import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Quote, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { TestimonialItem } from "@/types/trust";

interface AdminTestimonialsProps {
  testimonials: TestimonialItem[];
}

export default function AdminTestimonials({
  testimonials,
}: AdminTestimonialsProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    author_name: "",
    role_or_city: "",
    quote: "",
    rating: "5",
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.post("/admin/testimonials", form, {
      onSuccess: () =>
        setForm({ author_name: "", role_or_city: "", quote: "", rating: "5" }),
    });
  };

  return (
    <PortalLayout portal="admin" title="Testimonials">
      <Head title={t("Testimonials")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Quote className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Add Devotee / Member Testimonial")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Author Name *")}
            value={form.author_name}
            onChange={(e) =>
              setForm({ ...form, author_name: e.target.value })
            }
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder={t("Role or City (e.g. Bareilly)")}
            value={form.role_or_city}
            onChange={(e) =>
              setForm({ ...form, role_or_city: e.target.value })
            }
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
            className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="5">{t("5 Stars")}</option>
            <option value="4">{t("4 Stars")}</option>
            <option value="3">{t("3 Stars")}</option>
          </select>
        </div>

        <textarea
          required
          rows={3}
          placeholder={t("Testimonial Quote *")}
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Add Testimonial")}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {testimonials.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-border bg-white p-5 flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-sm italic text-foreground/85">“{item.quote}”</p>
              <div className="mt-3 font-serif font-bold text-maroon text-sm">
                {item.author_name}
              </div>
              <div className="text-xs text-muted">{item.role_or_city}</div>
            </div>
            <button
              type="button"
              onClick={() => router.delete(`/admin/testimonials/${item.id}`)}
              className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
