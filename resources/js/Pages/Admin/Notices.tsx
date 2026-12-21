import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Bell, Mail, Pencil, Pin, PinOff, Save, Trash2, X } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { IconActionButton } from "@/Components/IconActionButton";
import { getNoticeCategoryBadgeClass } from "@/data/noticeStyles";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { NoticeItem, SharedPageProps } from "@/types/trust";

interface AdminNoticesProps {
  notices: NoticeItem[];
}

const NOTICE_RULES = {
  title: validators.compose(validators.required(), validators.minLength(3)),
  body: validators.compose(validators.required(), validators.minLength(5)),
};

export default function AdminNotices({ notices }: AdminNoticesProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const createCtrl = useValidatedForm({
    initialValues: {
      title: "",
      title_hi: "",
      body: "",
      body_hi: "",
      category: "General",
      audience: "all_members",
      is_pinned: false,
      is_public: false,
      send_email: true,
    },
    rules: NOTICE_RULES,
    serverErrors,
  });

  const editCtrl = useValidatedForm({
    initialValues: {
      title: "",
      title_hi: "",
      body: "",
      body_hi: "",
      category: "General",
      audience: "all_members",
      is_pinned: false,
      is_public: false,
    },
    rules: NOTICE_RULES,
    serverErrors,
  });

  const startEdit = (n: NoticeItem) => {
    setEditingId(n.id);
    editCtrl.reset({
      title: n.title,
      title_hi: n.title_hi || "",
      body: n.body,
      body_hi: n.body_hi || "",
      category: n.category || "General",
      audience: n.audience || "all_members",
      is_pinned: Boolean(n.is_pinned),
      is_public: Boolean(n.is_public),
    });
  };

  const handleUpdate = (id: number) =>
    editCtrl.handleSubmit((vals) => {
      setUpdating(true);
      router.put(`/admin/notices/${id}`, vals, {
        preserveScroll: true,
        onSuccess: () => setEditingId(null),
        onFinish: () => setUpdating(false),
      });
    });

  const handleSubmit = createCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/admin/notices", vals, {
      onSuccess: () => createCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="Notice System">
      <Head title={t("Notice System")} />

      <BaseForm
        title={t("Issue Notice to Members")}
        icon={Bell}
        onSubmit={handleSubmit}
        isDirty={createCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Publish Notice")}
        validationBanner={createCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField className="sm:col-span-2" error={createCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Notice Title *")}
              value={createCtrl.values.title}
              onChange={(e) => createCtrl.setValue("title", e.target.value)}
              onBlur={() => createCtrl.touch("title")}
              className={createCtrl.fieldClass("title")}
            />
          </FormField>
          <FormField error={createCtrl.error("category")}>
            <select
              value={createCtrl.values.category}
              onChange={(e) => createCtrl.setValue("category", e.target.value)}
              className={createCtrl.fieldClass("category")}
            >
              <option value="General">{t("General")}</option>
              <option value="Meeting">{t("Meeting")}</option>
              <option value="Event">{t("Event")}</option>
              <option value="Urgent">{t("Urgent")}</option>
            </select>
          </FormField>
        </div>

        <FormField error={createCtrl.error("body")}>
          <textarea
            rows={3}
            placeholder={t("Notice Details / Circular Body *")}
            value={createCtrl.values.body}
            onChange={(e) => createCtrl.setValue("body", e.target.value)}
            onBlur={() => createCtrl.touch("body")}
            className={createCtrl.fieldClass("body")}
          />
        </FormField>

        <HindiFieldsSection>
          <FormField label={t("Hindi Title")}>
            <input
              type="text"
              placeholder={t("Hindi Title")}
              value={createCtrl.values.title_hi}
              onChange={(e) => createCtrl.setValue("title_hi", e.target.value)}
              className={createCtrl.fieldClass("title_hi")}
            />
          </FormField>
          <FormField label={t("Hindi Body")}>
            <textarea
              rows={2}
              placeholder={t("Hindi Body")}
              value={createCtrl.values.body_hi}
              onChange={(e) => createCtrl.setValue("body_hi", e.target.value)}
              className={createCtrl.fieldClass("body_hi")}
            />
          </FormField>
        </HindiFieldsSection>

        <div className="flex flex-wrap gap-5 text-xs text-maroon">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={createCtrl.values.is_pinned}
              onChange={(e) =>
                createCtrl.setValue("is_pinned", e.target.checked)
              }
            />
            {t("Pin to top")}
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={createCtrl.values.is_public}
              onChange={(e) =>
                createCtrl.setValue("is_public", e.target.checked)
              }
            />
            {t("Also show on Public Website strip")}
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={createCtrl.values.send_email}
              onChange={(e) =>
                createCtrl.setValue("send_email", e.target.checked)
              }
            />
            {t("Email all active members immediately")}
          </label>
        </div>
      </BaseForm>

      <div className="space-y-3">
        {notices.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl border border-border bg-white p-5 space-y-4"
          >
            {editingId === n.id ? (
              <BaseForm
                variant="plain"
                className="space-y-4"
                title={t("Edit Notice")}
                headerAction={
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-maroon cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t("Cancel")}
                  </button>
                }
                onSubmit={handleUpdate(n.id)}
                isDirty={editCtrl.isDirty}
                isSubmitting={updating}
                submitLabel={t("Save Changes")}
                submitIcon={Save}
                validationBanner={editCtrl.validationBanner}
                footerLeft={
                  <div className="flex flex-wrap gap-5 text-xs text-maroon">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editCtrl.values.is_pinned}
                        onChange={(e) =>
                          editCtrl.setValue("is_pinned", e.target.checked)
                        }
                      />
                      {t("Pin to top")}
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editCtrl.values.is_public}
                        onChange={(e) =>
                          editCtrl.setValue("is_public", e.target.checked)
                        }
                      />
                      {t("Also show on Public Website strip")}
                    </label>
                  </div>
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FormField className="sm:col-span-2" error={editCtrl.error("title")}>
                    <input
                      type="text"
                      placeholder={t("Notice Title *")}
                      value={editCtrl.values.title}
                      onChange={(e) =>
                        editCtrl.setValue("title", e.target.value)
                      }
                      onBlur={() => editCtrl.touch("title")}
                      className={editCtrl.fieldClass("title")}
                    />
                  </FormField>
                  <FormField error={editCtrl.error("category")}>
                    <select
                      value={editCtrl.values.category}
                      onChange={(e) =>
                        editCtrl.setValue("category", e.target.value)
                      }
                      className={editCtrl.fieldClass("category")}
                    >
                      <option value="General">{t("General")}</option>
                      <option value="Meeting">{t("Meeting")}</option>
                      <option value="Event">{t("Event")}</option>
                      <option value="Urgent">{t("Urgent")}</option>
                    </select>
                  </FormField>
                </div>

                <FormField error={editCtrl.error("body")}>
                  <textarea
                    rows={3}
                    placeholder={t("Notice Details / Circular Body *")}
                    value={editCtrl.values.body}
                    onChange={(e) => editCtrl.setValue("body", e.target.value)}
                    onBlur={() => editCtrl.touch("body")}
                    className={editCtrl.fieldClass("body")}
                  />
                </FormField>

                <HindiFieldsSection defaultOpen={Boolean(editCtrl.values.title_hi || editCtrl.values.body_hi)}>
                  <FormField label={t("Hindi Title")}>
                    <input
                      type="text"
                      placeholder={t("Hindi Title")}
                      value={editCtrl.values.title_hi}
                      onChange={(e) =>
                        editCtrl.setValue("title_hi", e.target.value)
                      }
                      className={editCtrl.fieldClass("title_hi")}
                    />
                  </FormField>
                  <FormField label={t("Hindi Body")}>
                    <textarea
                      rows={2}
                      placeholder={t("Hindi Body")}
                      value={editCtrl.values.body_hi}
                      onChange={(e) =>
                        editCtrl.setValue("body_hi", e.target.value)
                      }
                      className={editCtrl.fieldClass("body_hi")}
                    />
                  </FormField>
                </HindiFieldsSection>
              </BaseForm>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${getNoticeCategoryBadgeClass(n.category)}`}
                    >
                      {t(n.category)}
                    </span>
                    {n.is_pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-2.5 py-0.5 font-semibold text-amber-200">
                        <Pin className="h-3 w-3" />
                        {t("Pinned")}
                      </span>
                    )}
                    {n.is_public && (
                      <span className="rounded-full bg-teal-100 border border-teal-200 px-2.5 py-0.5 font-semibold text-teal-800">
                        {t("Public")}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-maroon">
                    {n.title}
                  </h3>
                  <p className="text-sm text-muted whitespace-pre-line">
                    {n.body}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <IconActionButton
                    icon={n.is_pinned ? PinOff : Pin}
                    label={n.is_pinned ? t("Unpin") : t("Pin")}
                    onClick={() =>
                      router.patch(
                        `/admin/notices/${n.id}/toggle-pin`,
                        {},
                        { preserveScroll: true }
                      )
                    }
                    className={
                      n.is_pinned
                        ? "border border-amber-300 bg-amber-50 text-maroon hover:bg-amber-100"
                        : "border border-border bg-white text-maroon hover:bg-surface"
                    }
                  />
                  <IconActionButton
                    icon={Pencil}
                    label={t("Edit")}
                    onClick={() => startEdit(n)}
                    className="border border-border bg-white text-maroon hover:bg-surface"
                  />
                  <IconActionButton
                    icon={Mail}
                    label={t("Email Members")}
                    onClick={() => router.post(`/admin/notices/${n.id}/broadcast`)}
                  />
                  <IconActionButton
                    icon={Trash2}
                    label={t("Delete notice")}
                    onClick={() => router.delete(`/admin/notices/${n.id}`)}
                    tooltipAlign="right"
                    className="border border-red-200 text-red-600 hover:bg-red-50"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
