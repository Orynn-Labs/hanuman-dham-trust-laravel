import { FormEvent, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { Plus, Save, Trash2 } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import type { SiteSettingsMap } from "@/types/trust";

interface ContentSettingsProps {
  settings: SiteSettingsMap;
}

export default function AdminContentSettings({
  settings,
}: ContentSettingsProps) {
  const [aboutNgo, setAboutNgo] = useState(settings.about_ngo);
  const [presidentMessage, setPresidentMessage] = useState(
    settings.president_message
  );
  const [presidentPhoto, setPresidentPhoto] = useState<File | null>(null);
  const [objectives, setObjectives] = useState(settings.objectives || []);
  const [socialLinks, setSocialLinks] = useState(settings.social_links);
  const [mapLocation, setMapLocation] = useState(settings.map_location);
  const [donationSettings, setDonationSettings] = useState(
    settings.donation_settings
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    Object.entries(aboutNgo).forEach(([k, v]) =>
      payload.append(`about_ngo[${k}]`, v ?? "")
    );
    Object.entries(presidentMessage).forEach(([k, v]) =>
      payload.append(`president_message[${k}]`, v ?? "")
    );
    if (presidentPhoto) {
      payload.append("president_photo", presidentPhoto);
    }
    objectives.forEach((obj, idx) => {
      payload.append(`objectives[${idx}][title]`, obj.title);
      payload.append(`objectives[${idx}][description]`, obj.description);
    });
    Object.entries(socialLinks).forEach(([k, v]) =>
      payload.append(`social_links[${k}]`, v ?? "")
    );
    Object.entries(mapLocation).forEach(([k, v]) =>
      payload.append(`map_location[${k}]`, v ?? "")
    );
    Object.entries(donationSettings).forEach(([k, v]) =>
      payload.append(`donation_settings[${k}]`, v ?? "")
    );

    router.post("/admin/content", payload, { forceFormData: true });
  };

  return (
    <PortalLayout
      portal="admin"
      title="Website Content, Social Links & Google Map"
    >
      <Head title="Website Content & Settings" />

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* About NGO */}
        <section className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-maroon">
            About NGO / About Us
          </h2>
          <input
            type="text"
            required
            placeholder="Headline"
            value={aboutNgo.headline}
            onChange={(e) =>
              setAboutNgo({ ...aboutNgo, headline: e.target.value })
            }
            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="About Trust Introduction"
            value={aboutNgo.intro}
            onChange={(e) =>
              setAboutNgo({ ...aboutNgo, intro: e.target.value })
            }
            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <textarea
              required
              rows={2}
              placeholder="Mission"
              value={aboutNgo.mission}
              onChange={(e) =>
                setAboutNgo({ ...aboutNgo, mission: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Vision"
              value={aboutNgo.vision}
              onChange={(e) =>
                setAboutNgo({ ...aboutNgo, vision: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
        </section>

        {/* President's Message */}
        <section className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-maroon">
            President&apos;s Message
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="President Name"
              value={presidentMessage.name}
              onChange={(e) =>
                setPresidentMessage({
                  ...presidentMessage,
                  name: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Designation / Title"
              value={presidentMessage.title}
              onChange={(e) =>
                setPresidentMessage({
                  ...presidentMessage,
                  title: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setPresidentPhoto(e.target.files?.[0] ?? null)
              }
              className="rounded-xl border border-border px-3 py-2 text-xs"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Message Headline"
            value={presidentMessage.headline}
            onChange={(e) =>
              setPresidentMessage({
                ...presidentMessage,
                headline: e.target.value,
              })
            }
            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="President's Message Body"
            value={presidentMessage.message}
            onChange={(e) =>
              setPresidentMessage({
                ...presidentMessage,
                message: e.target.value,
              })
            }
            className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
          />
        </section>

        {/* Our Objectives */}
        <section className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-maroon">
              Our Objectives
            </h2>
            <button
              type="button"
              onClick={() =>
                setObjectives([
                  ...objectives,
                  { title: "", description: "" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3.5 py-1.5 text-xs font-semibold text-maroon cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Objective
            </button>
          </div>
          <div className="space-y-3">
            {objectives.map((obj, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start rounded-2xl bg-surface/40 p-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Objective Title"
                  value={obj.title}
                  onChange={(e) => {
                    const next = [...objectives];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setObjectives(next);
                  }}
                  className="sm:col-span-4 rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Description"
                  value={obj.description}
                  onChange={(e) => {
                    const next = [...objectives];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setObjectives(next);
                  }}
                  className="sm:col-span-7 rounded-xl border border-border bg-white px-3 py-2 text-sm"
                />
                {objectives.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setObjectives(objectives.filter((_, i) => i !== idx))
                    }
                    className="sm:col-span-1 rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer justify-self-end"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Social Media & Google Map */}
        <section className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-maroon">
            Social Media Links &amp; Google Map Location
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Facebook URL"
              value={socialLinks.facebook || ""}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, facebook: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Instagram URL"
              value={socialLinks.instagram || ""}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, instagram: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="YouTube Channel URL"
              value={socialLinks.youtube || ""}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, youtube: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="WhatsApp Link (wa.me/...)"
              value={socialLinks.whatsapp || ""}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, whatsapp: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="X / Twitter URL"
              value={socialLinks.x || ""}
              onChange={(e) =>
                setSocialLinks({ ...socialLinks, x: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Map Location Label"
              value={mapLocation.label || ""}
              onChange={(e) =>
                setMapLocation({ ...mapLocation, label: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Landmark"
              value={mapLocation.landmark || ""}
              onChange={(e) =>
                setMapLocation({ ...mapLocation, landmark: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Google Maps Embed URL"
              value={mapLocation.embed_url || ""}
              onChange={(e) =>
                setMapLocation({ ...mapLocation, embed_url: e.target.value })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Google Maps Directions URL"
              value={mapLocation.directions_url || ""}
              onChange={(e) =>
                setMapLocation({
                  ...mapLocation,
                  directions_url: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
        </section>

        {/* Donation & Admin Email Settings */}
        <section className="rounded-3xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-maroon">
            Donation Bank / UPI &amp; Email Notification Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="UPI ID"
              value={donationSettings.upi_id}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  upi_id: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Bank Name"
              value={donationSettings.bank_name}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  bank_name: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Account Name"
              value={donationSettings.account_name}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  account_name: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Account Number"
              value={donationSettings.account_number}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  account_number: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="IFSC Code"
              value={donationSettings.ifsc_code}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  ifsc_code: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              placeholder="Admin Notification Email"
              value={donationSettings.admin_notification_email}
              onChange={(e) =>
                setDonationSettings({
                  ...donationSettings,
                  admin_notification_email: e.target.value,
                })
              }
              className="rounded-xl border border-border px-3.5 py-2.5 text-sm"
            />
          </div>
        </section>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-primary-hover cursor-pointer"
        >
          <Save className="h-4 w-4" />
          Save All Website Settings
        </button>
      </form>
    </PortalLayout>
  );
}
