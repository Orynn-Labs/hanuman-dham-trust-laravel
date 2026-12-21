import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Trash2, Video } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, VideoItem } from "@/types/trust";

interface AdminVideosProps {
  videos: VideoItem[];
}

export default function AdminVideos({ videos }: AdminVideosProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      title: "",
      youtube_url: "",
      category: "Aarti & Bhajan",
      description: "",
      is_featured: true,
    },
    rules: {
      title: validators.compose(validators.required(), validators.minLength(2)),
      youtube_url: validators.compose(
        validators.required(),
        validators.youtubeUrl()
      ),
      category: validators.required(),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/admin/videos", vals, {
      onSuccess: () => formCtrl.reset(),
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <PortalLayout portal="admin" title="YouTube Videos">
      <Head title={t("Manage YouTube Videos")} />

      <BaseForm
        title={t("Add YouTube Video")}
        icon={Video}
        onSubmit={handleSubmit}
        isDirty={formCtrl.isDirty}
        isSubmitting={submitting}
        submitLabel={t("Add Video")}
        validationBanner={formCtrl.validationBanner}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField error={formCtrl.error("title")}>
            <input
              type="text"
              placeholder={t("Video Title *")}
              value={formCtrl.values.title}
              onChange={(e) => formCtrl.setValue("title", e.target.value)}
              onBlur={() => formCtrl.touch("title")}
              className={formCtrl.fieldClass("title")}
            />
          </FormField>
          <FormField error={formCtrl.error("youtube_url")}>
            <input
              type="text"
              placeholder={t("YouTube URL (watch?v=... or youtu.be/...) *")}
              value={formCtrl.values.youtube_url}
              onChange={(e) =>
                formCtrl.setValue("youtube_url", e.target.value)
              }
              onBlur={() => formCtrl.touch("youtube_url")}
              className={formCtrl.fieldClass("youtube_url")}
            />
          </FormField>
          <FormField error={formCtrl.error("category")}>
            <input
              type="text"
              placeholder={t("Category")}
              value={formCtrl.values.category}
              onChange={(e) => formCtrl.setValue("category", e.target.value)}
              onBlur={() => formCtrl.touch("category")}
              className={formCtrl.fieldClass("category")}
            />
          </FormField>
        </div>

        <FormField error={formCtrl.error("description")}>
          <textarea
            rows={2}
            placeholder={t("Description")}
            value={formCtrl.values.description}
            onChange={(e) => formCtrl.setValue("description", e.target.value)}
            className={formCtrl.fieldClass("description")}
          />
        </FormField>
      </BaseForm>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {videos.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border border-border bg-white overflow-hidden"
          >
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.youtube_id}`}
                title={v.title}
                className="h-full w-full"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-primary">{v.category}</div>
                <div className="font-serif text-base font-bold text-maroon">
                  {v.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.delete(`/admin/videos/${v.id}`)}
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
