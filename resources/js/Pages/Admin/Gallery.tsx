import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Image as ImageIcon, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { GalleryItem, SharedPageProps } from "@/types/trust";

interface AdminGalleryProps {
  items: GalleryItem[];
}

export default function AdminGallery({ items }: AdminGalleryProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      title: "",
      caption: "",
      category: "Mandir Darshan",
      is_featured: true,
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(2)),
      category: validators.required(),
    },
    fileRules: {
      image: validators.imageFile(4, true),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    const image = files.image;
    if (!image) return;
    setSubmitting(true);

    const payload = new FormData();
    payload.append("title", vals.title);
    payload.append("caption", vals.caption);
    payload.append("category", vals.category);
    payload.append("is_featured", vals.is_featured ? "1" : "0");
    payload.append("image", image);

    router.post("/admin/gallery", payload, {
      forceFormData: true,
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Photo Gallery">
      <Head title={t("Manage Photo Gallery")} />

      <BaseForm
        title={t("Upload Photo to Gallery")}
        icon={ImageIcon}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Upload Photo")}
        validationBanner={formCtrl.validationBanner}
        footerLeft={
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={formCtrl.values.is_featured}
              onChange={(e) =>
                formCtrl.setValue("is_featured", e.target.checked)
              }
            />
            {t("Feature on Home page")}
          </label>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={formCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Photo Title *")}
              value={formCtrl.values.title}
              onChange={(e) => formCtrl.setValue("title", e.target.value)}
              onBlur={() => formCtrl.touch("title")}
              className={formCtrl.fieldClass("title")}
            />
          </FormField>
          <FormField error={formCtrl.error("category")}>
            <input
              type="text"
              placeholder={t("Category (e.g. Festivals)")}
              value={formCtrl.values.category}
              onChange={(e) => formCtrl.setValue("category", e.target.value)}
              onBlur={() => formCtrl.touch("category")}
              className={formCtrl.fieldClass("category")}
            />
          </FormField>
          <FormField error={formCtrl.error("image")}>
            <input
              key={formCtrl.resetKey}
              type="file"
              accept="image/*"
              onChange={(e) =>
                formCtrl.setFile("image", e.target.files?.[0] ?? null)
              }
              className={formCtrl.fieldClass(
                "image",
                "w-full rounded-xl border bg-white px-3 py-2 text-xs text-foreground focus:outline-none"
              )}
            />
          </FormField>
        </div>

        <FormField error={formCtrl.error("caption")}>
          <input
            type="text"
            placeholder={t("Caption (Optional)")}
            value={formCtrl.values.caption}
            onChange={(e) => formCtrl.setValue("caption", e.target.value)}
            className={formCtrl.fieldClass("caption")}
          />
        </FormField>
      </BaseForm>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-border bg-white overflow-hidden"
          >
            <img
              src={item.image_path}
              alt={item.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-primary">
                  {item.category}
                </div>
                <div className="font-serif text-sm font-bold text-maroon">
                  {item.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.delete(`/admin/gallery/${item.id}`)}
                className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
