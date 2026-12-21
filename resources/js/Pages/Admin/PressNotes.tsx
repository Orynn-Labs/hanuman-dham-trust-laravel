import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import {
  Download,
  ExternalLink,
  Eye,
  Newspaper,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { PdfViewerModal, type PdfViewerDocument } from "@/Components/PdfViewerModal";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { PressNoteItem, SharedPageProps } from "@/types/trust";

interface AdminPressNotesProps {
  pressNotes: PressNoteItem[];
}

export default function AdminPressNotes({ pressNotes }: AdminPressNotesProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PdfViewerDocument | null>(null);

  const formRules = {
    title: validators.compose(validators.required(), validators.minLength(3)),
    type: validators.required(),
    external_url: validators.url(),
  };

  const createCtrl = useValidatedForm({
    initialValues: {
      title: "",
      type: "press_note" as "news_room" | "press_note",
      source: "",
      published_date: new Date().toISOString().slice(0, 10),
      external_url: "",
      summary: "",
      is_published: true,
    },
    rules: formRules,
    fileRules: {
      attachment: validators.clippingFile(6, false),
    },
    serverErrors,
  });

  const editCtrl = useValidatedForm({
    initialValues: {
      title: "",
      type: "press_note" as "news_room" | "press_note",
      source: "",
      published_date: "",
      external_url: "",
      summary: "",
      is_published: true,
    },
    rules: formRules,
    fileRules: {
      attachment: validators.clippingFile(6, false),
    },
    serverErrors,
  });

  const handleCreate = createCtrl.handleSubmit((vals, files) => {
    setSubmitting(true);
    const payload = new FormData();
    payload.append("title", vals.title);
    payload.append("type", vals.type);
    payload.append("source", vals.source);
    payload.append("published_date", vals.published_date);
    payload.append("external_url", vals.external_url);
    payload.append("summary", vals.summary);
    payload.append("is_published", vals.is_published ? "1" : "0");
    if (files.attachment) {
      payload.append("attachment", files.attachment);
    }

    router.post("/admin/press-notes", payload, {
      forceFormData: true,
      onSuccess: () => createCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  const startEdit = (item: PressNoteItem) => {
    setEditingId(item.id);
    editCtrl.reset({
      title: item.title,
      type: item.type || "press_note",
      source: item.source || "",
      published_date: item.published_date ? item.published_date.slice(0, 10) : "",
      external_url: item.external_url || "",
      summary: item.summary || "",
      is_published: Boolean(item.is_published),
    });
  };

  const handleUpdate = (id: number) =>
    editCtrl.handleSubmit((vals, files) => {
      setUpdating(true);
      const payload = new FormData();
      payload.append("title", vals.title);
      payload.append("type", vals.type);
      payload.append("source", vals.source);
      payload.append("published_date", vals.published_date);
      payload.append("external_url", vals.external_url);
      payload.append("summary", vals.summary);
      payload.append("is_published", vals.is_published ? "1" : "0");
      if (files.attachment) {
        payload.append("attachment", files.attachment);
      }

      router.post(`/admin/press-notes/${id}`, payload, {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => setEditingId(null),
        onFinish: () => setUpdating(false),
      });
    });

  return (
    <PortalLayout portal="admin" title="News Room & Press Notes">
      <Head title={t("News Room & Press Notes")} />

      <BaseForm
        title={t("Publish News Coverage or Press Note")}
        icon={Newspaper}
        onSubmit={handleCreate}
        isDirty={createCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Publish Item")}
        validationBanner={createCtrl.validationBanner}
        footerLeft={
          <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
            <input
              type="checkbox"
              checked={createCtrl.values.is_published}
              onChange={(e) =>
                createCtrl.setValue("is_published", e.target.checked)
              }
            />
            {t("Published on public website")}
          </label>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField className="sm:col-span-2" error={createCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Headline / Press Note Title *")}
              value={createCtrl.values.title}
              onChange={(e) => createCtrl.setValue("title", e.target.value)}
              onBlur={() => createCtrl.touch("title")}
              className={createCtrl.fieldClass("title")}
            />
          </FormField>

          <FormField label={t("Section")} error={createCtrl.error("type")}>
            <select
              value={createCtrl.values.type}
              onChange={(e) =>
                createCtrl.setValue(
                  "type",
                  e.target.value as "news_room" | "press_note"
                )
              }
              className={createCtrl.fieldClass("type")}
            >
              <option value="press_note">{t("Press Note")}</option>
              <option value="news_room">{t("News Room")}</option>
            </select>
          </FormField>

          <FormField
            label={t("Publication Date")}
            error={createCtrl.error("published_date")}
          >
            <input
              type="date"
              value={createCtrl.values.published_date}
              onChange={(e) =>
                createCtrl.setValue("published_date", e.target.value)
              }
              className={createCtrl.fieldClass("published_date")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={createCtrl.error("source")}>
            <input
              type="text"
              placeholder={t("Publication / Source (e.g. Amar Ujala)")}
              value={createCtrl.values.source}
              onChange={(e) => createCtrl.setValue("source", e.target.value)}
              className={createCtrl.fieldClass("source")}
            />
          </FormField>

          <FormField error={createCtrl.error("external_url")}>
            <input
              type="url"
              placeholder={t("External Coverage URL (Optional)")}
              value={createCtrl.values.external_url}
              onChange={(e) =>
                createCtrl.setValue("external_url", e.target.value)
              }
              onBlur={() => createCtrl.touch("external_url")}
              className={createCtrl.fieldClass("external_url")}
            />
          </FormField>

          <FormField
            label={t("Image or PDF Clipping")}
            error={createCtrl.error("attachment")}
          >
            <input
              key={createCtrl.resetKey}
              type="file"
              accept="image/*,.pdf,application/pdf"
              onChange={(e) =>
                createCtrl.setFile("attachment", e.target.files?.[0] ?? null)
              }
              className={createCtrl.fieldClass(
                "attachment",
                "w-full rounded-xl border bg-white px-3 py-2 text-xs text-foreground focus:outline-none"
              )}
            />
          </FormField>
        </div>

        <FormField error={createCtrl.error("summary")}>
          <textarea
            rows={2}
            placeholder={t("Summary / Excerpt (Optional)")}
            value={createCtrl.values.summary}
            onChange={(e) => createCtrl.setValue("summary", e.target.value)}
            className={createCtrl.fieldClass("summary")}
          />
        </FormField>
      </BaseForm>

      <div className="space-y-4">
        {pressNotes.map((item) => {
          const isEditing = editingId === item.id;
          const isPdf = item.attachment_type === "pdf" && item.attachment_path;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-white p-5 space-y-4"
            >
              {isEditing ? (
                <BaseForm
                  variant="plain"
                  title={t("Edit Press / News Item")}
                  icon={Pencil}
                  onSubmit={handleUpdate(item.id)}
                  isDirty={editCtrl.isDirty}
                  isSubmitting={updating}
                  submitLabel={t("Save Changes")}
                  validationBanner={editCtrl.validationBanner}
                  footerLeft={
                    <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editCtrl.values.is_published}
                        onChange={(e) =>
                          editCtrl.setValue("is_published", e.target.checked)
                        }
                      />
                      {t("Published on public website")}
                    </label>
                  }
                  footerRight={
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-maroon hover:bg-surface cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      {t("Cancel")}
                    </button>
                  }
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <FormField
                      className="sm:col-span-2"
                      error={editCtrl.error("title")}
                    >
                      <input
                        type="text"
                        value={editCtrl.values.title}
                        onChange={(e) =>
                          editCtrl.setValue("title", e.target.value)
                        }
                        onBlur={() => editCtrl.touch("title")}
                        className={editCtrl.fieldClass("title")}
                      />
                    </FormField>
                    <FormField error={editCtrl.error("type")}>
                      <select
                        value={editCtrl.values.type}
                        onChange={(e) =>
                          editCtrl.setValue(
                            "type",
                            e.target.value as "news_room" | "press_note"
                          )
                        }
                        className={editCtrl.fieldClass("type")}
                      >
                        <option value="press_note">{t("Press Note")}</option>
                        <option value="news_room">{t("News Room")}</option>
                      </select>
                    </FormField>
                    <FormField error={editCtrl.error("published_date")}>
                      <input
                        type="date"
                        value={editCtrl.values.published_date}
                        onChange={(e) =>
                          editCtrl.setValue("published_date", e.target.value)
                        }
                        className={editCtrl.fieldClass("published_date")}
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormField error={editCtrl.error("source")}>
                      <input
                        type="text"
                        placeholder={t("Publication / Source")}
                        value={editCtrl.values.source}
                        onChange={(e) =>
                          editCtrl.setValue("source", e.target.value)
                        }
                        className={editCtrl.fieldClass("source")}
                      />
                    </FormField>
                    <FormField error={editCtrl.error("external_url")}>
                      <input
                        type="url"
                        placeholder={t("External Coverage URL (Optional)")}
                        value={editCtrl.values.external_url}
                        onChange={(e) =>
                          editCtrl.setValue("external_url", e.target.value)
                        }
                        onBlur={() => editCtrl.touch("external_url")}
                        className={editCtrl.fieldClass("external_url")}
                      />
                    </FormField>
                    <FormField error={editCtrl.error("attachment")}>
                      <input
                        type="file"
                        accept="image/*,.pdf,application/pdf"
                        onChange={(e) =>
                          editCtrl.setFile(
                            "attachment",
                            e.target.files?.[0] ?? null
                          )
                        }
                        className={editCtrl.fieldClass(
                          "attachment",
                          "w-full rounded-xl border bg-white px-3 py-2 text-xs text-foreground focus:outline-none"
                        )}
                      />
                    </FormField>
                  </div>

                  <FormField error={editCtrl.error("summary")}>
                    <textarea
                      rows={2}
                      value={editCtrl.values.summary}
                      onChange={(e) =>
                        editCtrl.setValue("summary", e.target.value)
                      }
                      className={editCtrl.fieldClass("summary")}
                    />
                  </FormField>
                </BaseForm>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider ${
                          item.type === "news_room"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-maroon/10 text-maroon"
                        }`}
                      >
                        {item.type === "news_room"
                          ? t("News Room")
                          : t("Press Note")}
                      </span>
                      {item.source && (
                        <span className="font-semibold text-primary">
                          {item.source}
                        </span>
                      )}
                      {item.published_date && (
                        <span className="text-muted">
                          • {item.published_date.slice(0, 10)}
                        </span>
                      )}
                      {!item.is_published && (
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
                          {t("Draft")}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-base font-bold text-maroon">
                      {item.title}
                    </h3>
                    {item.summary && (
                      <p className="text-xs text-muted line-clamp-2">
                        {item.summary}
                      </p>
                    )}
                    {item.external_url && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {item.external_url}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isPdf && (
                      <>
                        <IconActionButton
                          icon={Eye}
                          label={t("Preview PDF")}
                          onClick={() =>
                            setPdfDoc({
                              title: item.title,
                              subtitle: item.source || undefined,
                              previewUrl: `/press-notes/${item.id}/attachment?preview=1`,
                              downloadUrl: `/press-notes/${item.id}/attachment`,
                            })
                          }
                        />
                        <IconActionLink
                          icon={Download}
                          label={t("Download PDF")}
                          href={`/press-notes/${item.id}/attachment`}
                          className="bg-primary text-white hover:bg-primary-hover"
                        />
                      </>
                    )}
                    <IconActionButton
                      icon={Pencil}
                      label={t("Edit")}
                      onClick={() => startEdit(item)}
                    />
                    <IconActionButton
                      icon={Trash2}
                      label={t("Delete")}
                      tooltipAlign="right"
                      className="border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      onClick={() =>
                        router.delete(`/admin/press-notes/${item.id}`)
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <PdfViewerModal document={pdfDoc} onClose={() => setPdfDoc(null)} />
    </PortalLayout>
  );
}
