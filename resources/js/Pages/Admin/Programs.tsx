import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Flame, Pencil, Plus, Save, Trash2, Upload } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { IconActionButton } from "@/Components/IconActionButton";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface ProgramRow {
  id: number;
  slug: string;
  title: string;
  hindi_title?: string | null;
  category: "Religious Seva" | "Charitable Welfare";
  short_description: string;
  short_description_hi?: string | null;
  overview?: string | null;
  overview_hi?: string | null;
  schedule?: string | null;
  schedule_hi?: string | null;
  beneficiaries?: string | null;
  beneficiaries_hi?: string | null;
  suggested_seva_inr: number;
  goal_amount?: number | null;
  raised_amount?: number;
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
  short_description_hi: "",
  overview: "",
  overview_hi: "",
  schedule: "",
  schedule_hi: "",
  beneficiaries: "",
  beneficiaries_hi: "",
  suggested_seva_inr: "1100",
  goal_amount: "",
  raised_amount: "0",
  highlights_text: "",
  icon_name: "flame" as ProgramRow["icon_name"],
  image_alt: "",
  sort_order: "0",
};

export default function AdminPrograms({ programs }: AdminProgramsProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const formCtrl = useValidatedForm({
    initialValues: EMPTY_PROGRAM,
    rules: {
      title: validators.compose(validators.required(), validators.minLength(2)),
      category: validators.required(),
      suggested_seva_inr: validators.compose(
        validators.required(),
        validators.minNumber(1)
      ),
      short_description: validators.compose(
        validators.required(),
        validators.minLength(5)
      ),
      goal_amount: validators.minNumber(1),
      raised_amount: validators.minNumber(0),
      sort_order: validators.minNumber(0),
    },
    fileRules: {
      image: validators.imageFile(4, false),
    },
    serverErrors,
  });

  const startEdit = (p: ProgramRow) => {
    setShowCreate(false);
    setEditingId(p.id);
    formCtrl.reset({
      title: p.title,
      hindi_title: p.hindi_title || "",
      category: p.category,
      short_description: p.short_description,
      short_description_hi: p.short_description_hi || "",
      overview: p.overview || "",
      overview_hi: p.overview_hi || "",
      schedule: p.schedule || "",
      schedule_hi: p.schedule_hi || "",
      beneficiaries: p.beneficiaries || "",
      beneficiaries_hi: p.beneficiaries_hi || "",
      suggested_seva_inr: String(p.suggested_seva_inr),
      goal_amount: p.goal_amount ? String(p.goal_amount) : "",
      raised_amount: String(p.raised_amount ?? 0),
      highlights_text: (p.highlights || []).join("\n"),
      icon_name: p.icon_name,
      image_alt: p.image_alt || "",
      sort_order: String(p.sort_order),
    });
    setPreviewUrl(p.image_path || null);
  };

  const startCreate = () => {
    setEditingId(null);
    setShowCreate(true);
    formCtrl.reset(EMPTY_PROGRAM);
    setPreviewUrl(null);
  };

  const handleSubmit = formCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    payload.append("title", vals.title);
    payload.append("hindi_title", vals.hindi_title);
    payload.append("category", vals.category);
    payload.append("short_description", vals.short_description);
    payload.append("short_description_hi", vals.short_description_hi);
    payload.append("overview", vals.overview);
    payload.append("overview_hi", vals.overview_hi);
    payload.append("schedule", vals.schedule);
    payload.append("schedule_hi", vals.schedule_hi);
    payload.append("beneficiaries", vals.beneficiaries);
    payload.append("beneficiaries_hi", vals.beneficiaries_hi);
    payload.append("suggested_seva_inr", vals.suggested_seva_inr);
    if (vals.goal_amount.trim() !== "") {
      payload.append("goal_amount", vals.goal_amount.trim());
    } else if (editingId) {
      payload.append("goal_amount", "");
    }
    payload.append("raised_amount", vals.raised_amount.trim() || "0");
    payload.append("icon_name", vals.icon_name);
    payload.append("image_alt", vals.image_alt);
    payload.append("sort_order", vals.sort_order);

    const lines = vals.highlights_text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    lines.forEach((line, idx) => payload.append(`highlights[${idx}]`, line));

    if (files.image) {
      payload.append("image", files.image);
    }

    const url = editingId ? `/admin/programs/${editingId}` : "/admin/programs";
    router.post(url, payload, {
      forceFormData: true,
      onSuccess: () => {
        setEditingId(null);
        setShowCreate(false);
        formCtrl.reset(EMPTY_PROGRAM);
      },
      onFinish: () => setSubmitting(false),
    });
  });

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
        <BaseForm
          variant="highlight"
          className="space-y-5"
          title={editingId ? t("Edit Program & Image") : t("Create New Program")}
          icon={Flame}
          headerAction={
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
          }
          onSubmit={handleSubmit}
          isDirty={formCtrl.isDirty}
          isSubmitting={submitting}
          submitLabel={editingId ? t("Update Program") : t("Create Program")}
          submitIcon={Save}
          submitVariant="maroon"
          validationBanner={formCtrl.validationBanner}
        >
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
                  key={formCtrl.resetKey}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    formCtrl.setFile("image", file);
                    if (file) setPreviewUrl(URL.createObjectURL(file));
                  }}
                />
              </label>
              {formCtrl.error("image") && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {formCtrl.error("image")}
                </p>
              )}
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t("Title *")} error={formCtrl.error("title")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                <input
                  type="text"
                  value={formCtrl.values.title}
                  onChange={(e) => formCtrl.setValue("title", e.target.value)}
                  onBlur={() => formCtrl.touch("title")}
                  className={formCtrl.fieldClass("title", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Hindi Title")} error={formCtrl.error("hindi_title")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                <input
                  type="text"
                  value={formCtrl.values.hindi_title}
                  onChange={(e) =>
                    formCtrl.setValue("hindi_title", e.target.value)
                  }
                  className={formCtrl.fieldClass("hindi_title", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Category *")} error={formCtrl.error("category")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                <select
                  value={formCtrl.values.category}
                  onChange={(e) =>
                    formCtrl.setValue(
                      "category",
                      e.target.value as ProgramRow["category"]
                    )
                  }
                  className={formCtrl.fieldClass("category", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                >
                  <option value="Religious Seva">{t("Religious Seva")}</option>
                  <option value="Charitable Welfare">{t("Charitable Welfare")}</option>
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label={t("Suggested INR *")} error={formCtrl.error("suggested_seva_inr")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                  <input
                    type="number"
                    min={1}
                    value={formCtrl.values.suggested_seva_inr}
                    onChange={(e) =>
                      formCtrl.setValue("suggested_seva_inr", e.target.value)
                    }
                    onBlur={() => formCtrl.touch("suggested_seva_inr")}
                    className={formCtrl.fieldClass("suggested_seva_inr", "w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none")}
                  />
                </FormField>
                <FormField label={t("Icon")} error={formCtrl.error("icon_name")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                  <select
                    value={formCtrl.values.icon_name}
                    onChange={(e) =>
                      formCtrl.setValue(
                        "icon_name",
                        e.target.value as ProgramRow["icon_name"]
                      )
                    }
                    className={formCtrl.fieldClass("icon_name", "w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none")}
                  >
                    <option value="flame">{t("Flame")}</option>
                    <option value="utensils">{t("Utensils")}</option>
                    <option value="heart">{t("Heart")}</option>
                    <option value="book">{t("Book")}</option>
                    <option value="stethoscope">{t("Medical")}</option>
                    <option value="sparkles">{t("Sparkles")}</option>
                  </select>
                </FormField>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label={t("Short Description *")} error={formCtrl.error("short_description")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <textarea
                rows={2}
                value={formCtrl.values.short_description}
                onChange={(e) =>
                  formCtrl.setValue("short_description", e.target.value)
                }
                onBlur={() => formCtrl.touch("short_description")}
                className={formCtrl.fieldClass("short_description", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
            <FormField label={t("Full Overview")} error={formCtrl.error("overview")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <textarea
                rows={2}
                value={formCtrl.values.overview}
                onChange={(e) => formCtrl.setValue("overview", e.target.value)}
                className={formCtrl.fieldClass("overview", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
            <FormField label={t("Schedule")} error={formCtrl.error("schedule")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <input
                type="text"
                value={formCtrl.values.schedule}
                onChange={(e) => formCtrl.setValue("schedule", e.target.value)}
                className={formCtrl.fieldClass("schedule", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
            <FormField label={t("Beneficiaries")} error={formCtrl.error("beneficiaries")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <input
                type="text"
                value={formCtrl.values.beneficiaries}
                onChange={(e) =>
                  formCtrl.setValue("beneficiaries", e.target.value)
                }
                className={formCtrl.fieldClass("beneficiaries", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
          </div>

          <HindiFieldsSection>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label={t("Hindi Short Description")}>
                <textarea
                  rows={2}
                  value={formCtrl.values.short_description_hi}
                  onChange={(e) =>
                    formCtrl.setValue("short_description_hi", e.target.value)
                  }
                  className={formCtrl.fieldClass("short_description_hi", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Hindi Overview")}>
                <textarea
                  rows={2}
                  value={formCtrl.values.overview_hi}
                  onChange={(e) =>
                    formCtrl.setValue("overview_hi", e.target.value)
                  }
                  className={formCtrl.fieldClass("overview_hi", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Hindi Schedule")}>
                <input
                  type="text"
                  value={formCtrl.values.schedule_hi}
                  onChange={(e) =>
                    formCtrl.setValue("schedule_hi", e.target.value)
                  }
                  className={formCtrl.fieldClass("schedule_hi", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Hindi Beneficiaries")}>
                <input
                  type="text"
                  value={formCtrl.values.beneficiaries_hi}
                  onChange={(e) =>
                    formCtrl.setValue("beneficiaries_hi", e.target.value)
                  }
                  className={formCtrl.fieldClass("beneficiaries_hi", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
            </div>
          </HindiFieldsSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label={t("Campaign Goal INR (Optional)")} error={formCtrl.error("goal_amount")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <input
                type="number"
                min={1}
                placeholder={t("Leave empty for regular Seva program")}
                value={formCtrl.values.goal_amount}
                onChange={(e) =>
                  formCtrl.setValue("goal_amount", e.target.value)
                }
                onBlur={() => formCtrl.touch("goal_amount")}
                className={formCtrl.fieldClass("goal_amount", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
            <FormField label={t("Raised Amount (INR)")} error={formCtrl.error("raised_amount")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <input
                type="number"
                min={0}
                value={formCtrl.values.raised_amount}
                onChange={(e) =>
                  formCtrl.setValue("raised_amount", e.target.value)
                }
                onBlur={() => formCtrl.touch("raised_amount")}
                className={formCtrl.fieldClass("raised_amount", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField className="sm:col-span-2" label={t("Key Highlights (one per line)")} error={formCtrl.error("highlights_text")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
              <textarea
                rows={3}
                value={formCtrl.values.highlights_text}
                onChange={(e) =>
                  formCtrl.setValue("highlights_text", e.target.value)
                }
                className={formCtrl.fieldClass("highlights_text", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
              />
            </FormField>
            <div className="space-y-3">
              <FormField label={t("Image Alt Text")} error={formCtrl.error("image_alt")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                <input
                  type="text"
                  value={formCtrl.values.image_alt}
                  onChange={(e) =>
                    formCtrl.setValue("image_alt", e.target.value)
                  }
                  className={formCtrl.fieldClass("image_alt", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
              <FormField label={t("Sort Order")} error={formCtrl.error("sort_order")} labelClassName="block text-xs font-bold uppercase text-maroon mb-1">
                <input
                  type="number"
                  min={0}
                  value={formCtrl.values.sort_order}
                  onChange={(e) =>
                    formCtrl.setValue("sort_order", e.target.value)
                  }
                  onBlur={() => formCtrl.touch("sort_order")}
                  className={formCtrl.fieldClass("sort_order", "w-full rounded-xl border bg-white px-3.5 py-2 text-sm focus:outline-none")}
                />
              </FormField>
            </div>
          </div>
        </BaseForm>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {programs.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-border bg-white overflow-visible shadow-xs flex"
          >
            <img
              src={p.image_path || "/images/program-nitya-pooja.jpg"}
              alt={p.title}
              className="w-32 rounded-l-2xl object-cover shrink-0 bg-surface"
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
                {p.goal_amount && p.goal_amount > 0 && (
                  <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                    {t("Goal:")} ₹{(p.raised_amount ?? 0).toLocaleString("en-IN")} / ₹
                    {p.goal_amount.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-end gap-2">
                <IconActionButton
                  icon={Pencil}
                  label={t("Edit")}
                  onClick={() => startEdit(p)}
                />
                <IconActionButton
                  icon={Trash2}
                  label={t("Delete program")}
                  onClick={() => router.delete(`/admin/programs/${p.id}`)}
                  tooltipAlign="right"
                  className="border border-red-200 text-red-600 hover:bg-red-50"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
