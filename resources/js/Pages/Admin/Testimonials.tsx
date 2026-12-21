import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Quote, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, TestimonialItem } from "@/types/trust";

interface AdminTestimonialsProps {
  testimonials: TestimonialItem[];
}

export default function AdminTestimonials({
  testimonials,
}: AdminTestimonialsProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      author_name: "",
      author_name_hi: "",
      role_or_city: "",
      role_or_city_hi: "",
      quote: "",
      quote_hi: "",
      rating: "5",
    },
    rules: {
      author_name: validators.compose(
        validators.required(),
        validators.minLength(2)
      ),
      quote: validators.compose(
        validators.required(),
        validators.minLength(10)
      ),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/admin/testimonials", vals, {
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Testimonials">
      <Head title={t("Testimonials")} />

      <BaseForm
        title={t("Add Devotee / Member Testimonial")}
        icon={Quote}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Add Testimonial")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={formCtrl.error("author_name")}>
            <input
              type="text"
              placeholder={t("Author Name *")}
              value={formCtrl.values.author_name}
              onChange={(e) =>
                formCtrl.setValue("author_name", e.target.value)
              }
              onBlur={() => formCtrl.touch("author_name")}
              className={formCtrl.fieldClass("author_name")}
            />
          </FormField>
          <FormField error={formCtrl.error("role_or_city")}>
            <input
              type="text"
              placeholder={t("Role or City (e.g. Bareilly)")}
              value={formCtrl.values.role_or_city}
              onChange={(e) =>
                formCtrl.setValue("role_or_city", e.target.value)
              }
              className={formCtrl.fieldClass("role_or_city")}
            />
          </FormField>
          <FormField error={formCtrl.error("rating")}>
            <select
              value={formCtrl.values.rating}
              onChange={(e) => formCtrl.setValue("rating", e.target.value)}
              className={formCtrl.fieldClass("rating")}
            >
              <option value="5">{t("5 Stars")}</option>
              <option value="4">{t("4 Stars")}</option>
              <option value="3">{t("3 Stars")}</option>
            </select>
          </FormField>
        </div>

        <FormField error={formCtrl.error("quote")}>
          <textarea
            rows={3}
            placeholder={t("Testimonial Quote *")}
            value={formCtrl.values.quote}
            onChange={(e) => formCtrl.setValue("quote", e.target.value)}
            onBlur={() => formCtrl.touch("quote")}
            className={formCtrl.fieldClass("quote")}
          />
        </FormField>

        <HindiFieldsSection>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label={t("Hindi Name")}>
              <input
                type="text"
                placeholder={t("Hindi Name")}
                value={formCtrl.values.author_name_hi}
                onChange={(e) =>
                  formCtrl.setValue("author_name_hi", e.target.value)
                }
                className={formCtrl.fieldClass("author_name_hi")}
              />
            </FormField>
            <FormField label={t("Hindi Role / City")}>
              <input
                type="text"
                placeholder={t("Hindi Role / City")}
                value={formCtrl.values.role_or_city_hi}
                onChange={(e) =>
                  formCtrl.setValue("role_or_city_hi", e.target.value)
                }
                className={formCtrl.fieldClass("role_or_city_hi")}
              />
            </FormField>
          </div>
          <FormField label={t("Hindi Quote")}>
            <textarea
              rows={2}
              placeholder={t("Hindi Quote")}
              value={formCtrl.values.quote_hi}
              onChange={(e) => formCtrl.setValue("quote_hi", e.target.value)}
              className={formCtrl.fieldClass("quote_hi")}
            />
          </FormField>
        </HindiFieldsSection>
      </BaseForm>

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
