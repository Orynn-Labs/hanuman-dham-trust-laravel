import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Flame, Pencil, Plus, Save, Trash2, Upload } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface ProgramRow {
  id: number;
  slug: string;
  title: string;
  hindi_title?: string | null;
  category: "Religious Seva" | "Charitable Welfare";
  short_description: string;
  overview?: string | null;
  schedule?: string | null;
  beneficiaries?: string | null;
  suggested_seva_inr: number;
  highlights?: string[] | null;
  icon_name: "flame" | "utensils" | "heart" | "book" | "stethoscope" | "sparkles";
  image_path?: string | null;
  image_alt?: string | null;
  sort_order: number;
  is_published: boolean;
}

interface AdminProgramsProps {
  programs: ProgramRow[];
}

const EMPTY_PROGRAM = {
  title: "",
  hindi_title: "",
  category: "Religious Seva" as "Religious Seva" | "Charitable Welfare",
  short_description: "",
  overview: "",
  schedule: "",
  beneficiaries: "",
  suggested_seva_inr: "1100",
  highlights_text: "",
  icon_name: "flame" as ProgramRow["icon_name"],
  image_alt: "",
  sort_order: "0",
};

export default function AdminPrograms({ programs }: AdminProgramsProps) {
  const { t } = useTranslation();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_PROGRAM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const startEdit = (p: ProgramRow) => {
    setShowCreate(false);
    setEditingId(p.id);
    setForm({
      title: p.title,
      hindi_title: p.hindi_title || "",
      category: p.category,
      short_description: p.short_description,
      overview: p.overview || "",
      schedule: p.schedule || "",
      beneficiaries: p.beneficiaries || "",
      suggested_seva_inr: String(p.suggested_seva_inr),
      highlights_text: (p.highlights || []).join("\n"),
      icon_name: p.icon_name,
      image_alt: p.image_alt || "",
      sort_order: String(p.sort_order),
    });
    setImageFile(null);
    setPreviewUrl(p.image_path || null);
  };

  const startCreate = () => {
    setEditingId(null);
    setShowCreate(true);
    setForm(EMPTY_PROGRAM);
    setImageFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append("title", form.title);
    payload.append("hindi_title", form.hindi_title);
    payload.append("category", form.category);
    payload.append("short_description", form.short_description);
    payload.append("overview", form.overview);
    payload.append("schedule", form.schedule);
    payload.append("beneficiaries", form.beneficiaries);
    payload.append("suggested_seva_inr", form.suggested_seva_inr);
    payload.append("icon_name", form.icon_name);
    payload.append("image_alt", form.image_alt);
    payload.append("sort_order", form.sort_order);

    const lines = form.highlights_text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    lines.forEach((line, idx) => payload.append(`highlights[${idx}]`, line));

    if (imageFile) {
      payload.append("image", imageFile);
    }

    const url = editingId ? `/admin/programs/${editingId}` : "/admin/programs";
    router.post(url, payload, {
      forceFormData: true,
      onSuccess: () => {
        setEditingId(null);
        setShowCreate(false);
        setImageFile(null);
      },
    });
  };

  const isFormOpen = showCreate || editingId !== null;

  return (
    <PortalLayout portal="admin" title="Programs & Seva CMS">
      <Head title={t("Programs & Seva CMS")} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t("Edit program titles, descriptions, schedules, highlights, suggested amounts, and images displayed across Home, Programs, and Donate.")}
        </p>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t("Add New Program")}
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-amber-300 bg-white p-6 space-y-5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-primary" />
              <h2 className="font-serif text-lg font-bold text-maroon">
                {editingId ? t("Edit Program & Image") : t("Create New Program")}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setShowCreate(false);
              }}
              className="text-xs font-semibold text-muted hover:text-maroon cursor-pointer"
            >
              {t("Cancel")}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 space-y-2">
              <div className="aspect-[16/10] w-full rounded-2xl border border-border bg-surface overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Program preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs text-muted">
                    {t("Default program image")}
                  </div>
                )}
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-border px-4 py-1.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {t("Change Program Image")}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setImageFile(file);
                    if (file) setPreviewUrl(URL.createObjectURL(file));
                  }}
                />
              </label>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Title *")}
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Hindi Title")}
                </label>
                <input
                  type="text"
                  value={form.hindi_title}
                  onChange={(e) =>
                    setForm({ ...form, hindi_title: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Category *")}
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value as ProgramRow["category"],
                    })
                  }
                  className="w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                >
                  <option value="Religious Seva">{t("Religious Seva")}</option>
                  <option value="Charitable Welfare">{t("Charitable Welfare")}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-maroon mb-1">
                    {t("Suggested INR *")}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.suggested_seva_inr}
                    onChange={(e) =>
                      setForm({ ...form, suggested_seva_inr: e.target.value })
                    }
                    className="w-full rounded-xl border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-maroon mb-1">
                    {t("Icon")}
                  </label>
                  <select
                    value={form.icon_name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        icon_name: e.target.value as ProgramRow["icon_name"],
                      })
                    }
                    className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                  >
                    <option value="flame">{t("Flame")}</option>
                    <option value="utensils">{t("Utensils")}</option>
                    <option value="heart">{t("Heart")}</option>
                    <option value="book">{t("Book")}</option>
                    <option value="stethoscope">{t("Medical")}</option>
                    <option value="sparkles">{t("Sparkles")}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                {t("Short Description *")}
              </label>
              <textarea
                required
                rows={2}
                value={form.short_description}
                onChange={(e) =>
                  setForm({ ...form, short_description: e.target.value })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                {t("Full Overview")}
              </label>
              <textarea
                rows={2}
                value={form.overview}
                onChange={(e) => setForm({ ...form, overview: e.target.value })}
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                {t("Schedule")}
              </label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                {t("Beneficiaries")}
              </label>
              <input
                type="text"
                value={form.beneficiaries}
                onChange={(e) =>
                  setForm({ ...form, beneficiaries: e.target.value })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-maroon mb-1">
                {t("Key Highlights (one per line)")}
              </label>
              <textarea
                rows={3}
                value={form.highlights_text}
                onChange={(e) =>
                  setForm({ ...form, highlights_text: e.target.value })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Image Alt Text")}
                </label>
                <input
                  type="text"
                  value={form.image_alt}
                  onChange={(e) =>
                    setForm({ ...form, image_alt: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Sort Order")}
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({ ...form, sort_order: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {editingId ? t("Update Program") : t("Create Program")}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-border bg-white overflow-hidden shadow-xs flex"
          >
            <img
              src={p.image_path || "/images/program-nitya-pooja.jpg"}
              alt={p.title}
              className="w-32 object-cover shrink-0 bg-surface"
            />
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  {t(p.category)} • ₹{p.suggested_seva_inr.toLocaleString("en-IN")}
                </span>
                <h3 className="font-serif text-base font-bold text-maroon">
                  {p.title}
                </h3>
                <p className="mt-1 text-xs text-muted line-clamp-2">
                  {p.short_description}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {t("Edit")}
                </button>
                <button
                  type="button"
                  onClick={() => router.delete(`/admin/programs/${p.id}`)}
                  className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label={t("Delete program")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
