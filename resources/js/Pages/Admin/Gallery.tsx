import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Image as ImageIcon, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { GalleryItem } from "@/types/trust";

interface AdminGalleryProps {
  items: GalleryItem[];
}

export default function AdminGallery({ items }: AdminGalleryProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("Mandir Darshan");
  const [isFeatured, setIsFeatured] = useState(true);
  const [image, setImage] = useState<File | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!image) return;
    const payload = new FormData();
    payload.append("title", title);
    payload.append("caption", caption);
    payload.append("category", category);
    payload.append("is_featured", isFeatured ? "1" : "0");
    payload.append("image", image);

    router.post("/admin/gallery", payload, {
      forceFormData: true,
      onSuccess: () => {
        setTitle("");
        setCaption("");
        setImage(null);
      },
    });
  };

  return (
    <PortalLayout portal="admin" title="Photo Gallery">
      <Head title={t("Manage Photo Gallery")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Upload Photo to Gallery")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Photo Title *")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("Category (e.g. Festivals)")}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="file"
            required
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            className="rounded-xl border border-border px-3 py-2 text-xs"
          />
        </div>

        <input
          type="text"
          placeholder={t("Caption (Optional)")}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            {t("Feature on Home page")}
          </label>
          <button
            type="submit"
            className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
          >
            {t("Upload Photo")}
          </button>
        </div>
      </form>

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
