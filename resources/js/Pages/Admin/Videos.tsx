import { FormEvent, useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Trash2, Video } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps, VideoItem } from "@/types/trust";

interface AdminVideosProps {
  videos: VideoItem[];
}

export default function AdminVideos({ videos }: AdminVideosProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const errors = (props.errors ?? {}) as Record<string, string>;

  const [form, setForm] = useState({
    title: "",
    youtube_url: "",
    category: "Aarti & Bhajan",
    description: "",
    is_featured: true,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.post("/admin/videos", form, {
      onSuccess: () =>
        setForm({
          title: "",
          youtube_url: "",
          category: "Aarti & Bhajan",
          description: "",
          is_featured: true,
        }),
    });
  };

  return (
    <PortalLayout portal="admin" title="YouTube Videos">
      <Head title={t("Manage YouTube Videos")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-lg font-bold text-maroon">
            {t("Add YouTube Video")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder={t("Video Title *")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("YouTube URL (watch?v=... or youtu.be/...) *")}
            value={form.youtube_url}
            onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("Category")}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </div>
        {errors.youtube_url && (
          <p className="text-xs text-red-600">{errors.youtube_url}</p>
        )}

        <textarea
          rows={2}
          placeholder={t("Description")}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
        />

        <button
          type="submit"
          className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
        >
          {t("Add Video")}
        </button>
      </form>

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
