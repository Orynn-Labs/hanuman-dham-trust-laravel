import { FormEvent, useMemo, useState } from "react";
import { Head, router } from "@inertiajs/react";
import {
  FileText,
  Globe,
  HeartHandshake,
  Home,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { BaseForm } from "@/Components/BaseForm";
import { HindiFieldsSection } from "@/Components/HindiFieldsSection";
import { deepEqual, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SiteSettingsMap } from "@/types/trust";

interface ContentSettingsProps {
  settings: SiteSettingsMap;
}

type StudioSection =
  | "branding_media"
  | "home_page"
  | "about_ngo"
  | "trust_identity"
  | "pages_copy"
  | "transparency_legal"
  | "social_map"
  | "donation_settings"
  | "legal_policies";

const STUDIO_NAV: Array<{
  id: StudioSection;
  label: string;
  desc: string;
  icon: typeof Home;
}> = [
  {
    id: "branding_media",
    label: "Images & Banners",
    desc: "Logo, Hero, About & Contact photos",
    icon: ImageIcon,
  },
  {
    id: "home_page",
    label: "Home Page",
    desc: "Hero text, CTAs, Impact Metrics",
    icon: Home,
  },
  {
    id: "about_ngo",
    label: "About, President & Objectives",
    desc: "About NGO, Pillars, President, Goals",
    icon: Users,
  },
  {
    id: "trust_identity",
    label: "Trust Identity & Darshan",
    desc: "Name, Address, Phone, Timings",
    icon: Layers,
  },
  {
    id: "pages_copy",
    label: "All Page Headers",
    desc: "Titles & intros for every page",
    icon: FileText,
  },
  {
    id: "transparency_legal",
    label: "Transparency & Legal",
    desc: "PAN, Form 106, Commitments",
    icon: ShieldCheck,
  },
  {
    id: "social_map",
    label: "Social Links & Google Map",
    desc: "Social URLs & Map location",
    icon: Globe,
  },
  {
    id: "donation_settings",
    label: "Donation & Email Settings",
    desc: "UPI, Bank & Admin alert email",
    icon: HeartHandshake,
  },
  {
    id: "legal_policies",
    label: "Legal & Compliance Policies",
    desc: "Terms, Privacy, Refund & Disclaimer",
    icon: FileText,
  },
];

const PAGE_LABELS: Record<string, string> = {
  programs: "Programs & Seva (/programs)",
  transparency: "Transparency (/transparency)",
  donate: "Donate (/donate)",
  contact: "Contact & Visit (/contact)",
  activities: "Activities (/activities)",
  events: "Upcoming Events (/events)",
  gallery: "Photo Gallery (/gallery)",
  videos: "YouTube Videos (/videos)",
  donors: "List of Donors (/donors)",
  membership: "Membership Form (/membership)",
  verification: "Member Verification (/member-verification)",
};

function appendFormData(fd: FormData, key: string, value: unknown) {
  if (value === null || value === undefined) {
    fd.append(key, "");
    return;
  }
  if (typeof value === "boolean") {
    fd.append(key, value ? "1" : "0");
    return;
  }
  if (typeof value === "number" || typeof value === "string") {
    fd.append(key, String(value));
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => appendFormData(fd, `${key}[${idx}]`, item));
    return;
  }
  if (typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) =>
      appendFormData(fd, `${key}[${k}]`, v)
    );
  }
}

export default function AdminContentSettings({
  settings,
}: ContentSettingsProps) {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] =
    useState<StudioSection>("branding_media");
  const [selectedPageKey, setSelectedPageKey] = useState<string>("programs");
  const [submitting, setSubmitting] = useState(false);
  const [validationBanner, setValidationBanner] = useState<string | null>(null);
  const [baseline, setBaseline] = useState<SiteSettingsMap>(settings);

  const [branding, setBranding] = useState(settings.branding_media);
  const [brandingFiles, setBrandingFiles] = useState<
    Record<string, File | null>
  >({});
  const [brandingPreviews, setBrandingPreviews] = useState<
    Record<string, string>
  >({});

  const [trustIdentity, setTrustIdentity] = useState(settings.trust_identity);
  const [homePage, setHomePage] = useState(settings.home_page);
  const [aboutNgo, setAboutNgo] = useState(settings.about_ngo);
  const [presidentMessage, setPresidentMessage] = useState(
    settings.president_message
  );
  const [presidentPhoto, setPresidentPhoto] = useState<File | null>(null);
  const [presidentPreview, setPresidentPreview] = useState<string | null>(null);
  const [objectives, setObjectives] = useState(settings.objectives || []);
  const [legal, setLegal] = useState(settings.transparency_legal);
  const [pagesCopy, setPagesCopy] = useState(settings.pages_copy);
  const [socialLinks, setSocialLinks] = useState(settings.social_links);
  const [mapLocation, setMapLocation] = useState(settings.map_location);
  const [donationSettings, setDonationSettings] = useState(
    settings.donation_settings
  );
  const [upiQrFile, setUpiQrFile] = useState<File | null>(null);
  const upiQrPreviewUrl = useMemo(() => {
    if (upiQrFile) {
      return URL.createObjectURL(upiQrFile);
    }
    return donationSettings.upi_qr_path || "";
  }, [upiQrFile, donationSettings.upi_qr_path]);
  const [legalPolicies, setLegalPolicies] = useState(
    settings.legal_policies ?? {
      terms_and_conditions: { title: "Terms & Conditions", title_hi: "", last_updated: "", content: "", content_hi: "" },
      privacy_policy: { title: "Privacy Policy", title_hi: "", last_updated: "", content: "", content_hi: "" },
      refund_policy: { title: "Refund & Cancellation Policy", title_hi: "", last_updated: "", content: "", content_hi: "" },
      disclaimer: { title: "Disclaimer", title_hi: "", last_updated: "", content: "", content_hi: "" },
    }
  );

  const isSectionDirty = useMemo(() => {
    switch (activeSection) {
      case "branding_media":
        return (
          !deepEqual(branding, baseline.branding_media) ||
          Object.values(brandingFiles).some(Boolean)
        );
      case "home_page":
        return !deepEqual(homePage, baseline.home_page);
      case "about_ngo":
        return (
          !deepEqual(aboutNgo, baseline.about_ngo) ||
          !deepEqual(presidentMessage, baseline.president_message) ||
          !deepEqual(objectives, baseline.objectives || []) ||
          Boolean(presidentPhoto)
        );
      case "trust_identity":
        return !deepEqual(trustIdentity, baseline.trust_identity);
      case "pages_copy":
        return !deepEqual(pagesCopy, baseline.pages_copy);
      case "transparency_legal":
        return !deepEqual(legal, baseline.transparency_legal);
      case "social_map":
        return (
          !deepEqual(socialLinks, baseline.social_links) ||
          !deepEqual(mapLocation, baseline.map_location)
        );
      case "donation_settings":
        return (
          !deepEqual(donationSettings, baseline.donation_settings) ||
          Boolean(upiQrFile)
        );
      case "legal_policies":
        return !deepEqual(legalPolicies, baseline.legal_policies);
      default:
        return false;
    }
  }, [
    activeSection,
    baseline,
    branding,
    brandingFiles,
    homePage,
    aboutNgo,
    presidentMessage,
    objectives,
    presidentPhoto,
    trustIdentity,
    pagesCopy,
    legal,
    socialLinks,
    mapLocation,
    donationSettings,
    upiQrFile,
    legalPolicies,
  ]);

  const validateActiveSection = (): string | null => {
    if (activeSection === "branding_media") {
      for (const file of Object.values(brandingFiles)) {
        const msg = validators.imageFile(4, false)(file, t);
        if (msg) return msg;
      }
    } else if (activeSection === "about_ngo") {
      const msg = validators.imageFile(4, false)(presidentPhoto, t);
      if (msg) return msg;
    } else if (activeSection === "trust_identity") {
      if (!trustIdentity.name?.trim()) return t("This field is required.");
      const emailErr = validators.email()(trustIdentity.email, trustIdentity, t);
      if (emailErr) return emailErr;
      const phoneErr = validators.phone()(trustIdentity.phone, trustIdentity, t);
      if (phoneErr) return phoneErr;
    } else if (activeSection === "social_map") {
      for (const urlVal of [
        socialLinks.facebook,
        socialLinks.instagram,
        socialLinks.youtube,
        socialLinks.x,
        mapLocation.embed_url,
        mapLocation.directions_url,
      ]) {
        const urlErr = validators.url()(urlVal, {}, t);
        if (urlErr) return urlErr;
      }
    } else if (activeSection === "donation_settings") {
      const emailErr = validators.email()(
        donationSettings.admin_notification_email,
        donationSettings,
        t
      );
      if (emailErr) return emailErr;
      if (upiQrFile) {
        const imgErr = validators.imageFile(4, false)(upiQrFile, t);
        if (imgErr) return imgErr;
      }
    }
    return null;
  };

  const publishSection = (e: FormEvent) => {
    e.preventDefault();
    if (!isSectionDirty) return;

    const validationError = validateActiveSection();
    if (validationError) {
      setValidationBanner(validationError);
      return;
    }
    setValidationBanner(null);
    setSubmitting(true);

    const payload = new FormData();

    if (activeSection === "branding_media") {
      appendFormData(payload, "branding_media", branding);
      (["logo_file", "hero_banner_file", "about_banner_file", "contact_banner_file"] as const).forEach(
        (key) => {
          const file = brandingFiles[key];
          if (file) payload.append(key, file);
        }
      );
    } else if (activeSection === "home_page") {
      appendFormData(payload, "home_page", homePage);
    } else if (activeSection === "about_ngo") {
      appendFormData(payload, "about_ngo", aboutNgo);
      appendFormData(payload, "president_message", presidentMessage);
      appendFormData(payload, "objectives", objectives);
      if (presidentPhoto) payload.append("president_photo", presidentPhoto);
    } else if (activeSection === "trust_identity") {
      appendFormData(payload, "trust_identity", trustIdentity);
    } else if (activeSection === "pages_copy") {
      appendFormData(payload, "pages_copy", pagesCopy);
    } else if (activeSection === "transparency_legal") {
      appendFormData(payload, "transparency_legal", legal);
    } else if (activeSection === "social_map") {
      appendFormData(payload, "social_links", socialLinks);
      appendFormData(payload, "map_location", mapLocation);
    } else if (activeSection === "donation_settings") {
      appendFormData(payload, "donation_settings", donationSettings);
      if (upiQrFile) payload.append("upi_qr_file", upiQrFile);
    } else if (activeSection === "legal_policies") {
      appendFormData(payload, "legal_policies", legalPolicies);
    }

    router.post("/admin/content", payload, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: (page) => {
        const freshSettings = (page.props as unknown as ContentSettingsProps)
          ?.settings;
        const syncedDonation =
          activeSection === "donation_settings" && freshSettings?.donation_settings
            ? freshSettings.donation_settings
            : donationSettings;
        if (activeSection === "donation_settings" && freshSettings?.donation_settings) {
          setDonationSettings(freshSettings.donation_settings);
        }
        setBaseline((prev) => ({
          ...prev,
          branding_media:
            activeSection === "branding_media" ? branding : prev.branding_media,
          home_page: activeSection === "home_page" ? homePage : prev.home_page,
          about_ngo: activeSection === "about_ngo" ? aboutNgo : prev.about_ngo,
          president_message:
            activeSection === "about_ngo"
              ? presidentMessage
              : prev.president_message,
          objectives:
            activeSection === "about_ngo" ? objectives : prev.objectives,
          trust_identity:
            activeSection === "trust_identity"
              ? trustIdentity
              : prev.trust_identity,
          pages_copy:
            activeSection === "pages_copy" ? pagesCopy : prev.pages_copy,
          transparency_legal:
            activeSection === "transparency_legal"
              ? legal
              : prev.transparency_legal,
          social_links:
            activeSection === "social_map" ? socialLinks : prev.social_links,
          map_location:
            activeSection === "social_map" ? mapLocation : prev.map_location,
          donation_settings:
            activeSection === "donation_settings"
              ? syncedDonation
              : prev.donation_settings,
          legal_policies:
            activeSection === "legal_policies"
              ? legalPolicies
              : prev.legal_policies,
        }));
        if (activeSection === "branding_media") setBrandingFiles({});
        if (activeSection === "about_ngo") setPresidentPhoto(null);
        if (activeSection === "donation_settings") setUpiQrFile(null);
      },
      onFinish: () => setSubmitting(false),
    });
  };

  const currentPageCopy = pagesCopy[selectedPageKey] ?? {
    kicker: "",
    heading: "",
    subtitle: "",
  };

  return (
    <PortalLayout portal="admin" title="Content Studio">
      <Head title={t("Content Studio")} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Studio Document List */}
        <aside className="lg:col-span-4 h-full rounded-3xl border border-border bg-white p-3 flex flex-col space-y-1 shadow-xs">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-primary">
            {t("Content Documents")}
          </div>
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setValidationBanner(null);
                  setActiveSection(item.id);
                }}
                className={`w-full text-left flex items-start gap-3 rounded-2xl px-3.5 py-3 transition-colors cursor-pointer ${
                  active
                    ? "bg-maroon text-amber-50 shadow-xs"
                    : "hover:bg-surface text-foreground"
                }`}
              >
                <Icon
                  className={`h-4 w-4 mt-0.5 shrink-0 ${
                    active ? "text-amber-300" : "text-primary"
                  }`}
                />
                <div>
                  <div className="text-sm font-semibold">{t(item.label)}</div>
                  <div
                    className={`text-[11px] ${
                      active ? "text-amber-200/80" : "text-muted"
                    }`}
                  >
                    {t(item.desc)}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Live Schema Editor */}
        <BaseForm
          className="lg:col-span-8 h-full p-6 sm:p-8 space-y-6"
          eyebrow={t("Editing Document")}
          title={t(STUDIO_NAV.find((n) => n.id === activeSection)?.label || "")}
          onSubmit={publishSection}
          isDirty={isSectionDirty}
          isSubmitting={submitting}
          submitLabel={t("Publish Changes")}
          submittingLabel={t("Publishing...")}
          submitIcon={Save}
          submitPlacement="header"
          validationBanner={validationBanner}
        >

          {/* 1. BRANDING & IMAGES */}
          {activeSection === "branding_media" && (
            <div className="space-y-6">
              {[
                {
                  title: "Site Logo / Emblem",
                  pathKey: "logo_path" as const,
                  altKey: "logo_alt" as const,
                  fileKey: "logo_file",
                },
                {
                  title: "Home Hero Banner Image",
                  pathKey: "hero_banner_path" as const,
                  altKey: "hero_banner_alt" as const,
                  fileKey: "hero_banner_file",
                },
                {
                  title: "About Page Banner Image",
                  pathKey: "about_banner_path" as const,
                  altKey: "about_banner_alt" as const,
                  fileKey: "about_banner_file",
                },
                {
                  title: "Contact Page Veranda Image",
                  pathKey: "contact_banner_path" as const,
                  altKey: "contact_banner_alt" as const,
                  fileKey: "contact_banner_file",
                },
              ].map((slot) => (
                <div
                  key={slot.fileKey}
                  className="rounded-2xl border border-border bg-surface/40 p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                >
                  <div className="sm:col-span-4 aspect-[16/10] rounded-xl border border-border bg-white overflow-hidden">
                    <img
                      src={brandingPreviews[slot.fileKey] || branding[slot.pathKey]}
                      alt={branding[slot.altKey]}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-8 space-y-2.5">
                    <div className="font-serif text-sm font-bold text-maroon">
                      {t(slot.title)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        {t("Upload New Image")}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            setBrandingFiles((prev) => ({
                              ...prev,
                              [slot.fileKey]: file,
                            }));
                            if (file) {
                              setBrandingPreviews((prev) => ({
                                ...prev,
                                [slot.fileKey]: URL.createObjectURL(file),
                              }));
                            }
                          }}
                        />
                      </label>
                      <span className="text-[11px] font-mono text-muted truncate max-w-xs">
                        {branding[slot.pathKey]}
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder={t("Image Alt Description")}
                      value={branding[slot.altKey]}
                      onChange={(e) =>
                        setBranding({ ...branding, [slot.altKey]: e.target.value })
                      }
                      className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. HOME PAGE */}
          {activeSection === "home_page" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-maroon mb-1">
                    {t("Hero Headline (White Text)")}
                  </label>
                  <input
                    type="text"
                    required
                    value={homePage.hero_headline_prefix}
                    onChange={(e) =>
                      setHomePage({
                        ...homePage,
                        hero_headline_prefix: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-maroon mb-1">
                    {t("Hero Headline (Gold Highlight)")}
                  </label>
                  <input
                    type="text"
                    required
                    value={homePage.hero_headline_highlight}
                    onChange={(e) =>
                      setHomePage({
                        ...homePage,
                        hero_headline_highlight: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Primary Button"
                  value={homePage.hero_primary_cta}
                  onChange={(e) =>
                    setHomePage({
                      ...homePage,
                      hero_primary_cta: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Secondary Button"
                  value={homePage.hero_secondary_cta}
                  onChange={(e) =>
                    setHomePage({
                      ...homePage,
                      hero_secondary_cta: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Tertiary Button"
                  value={homePage.hero_tertiary_cta}
                  onChange={(e) =>
                    setHomePage({
                      ...homePage,
                      hero_tertiary_cta: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
              </div>

              {/* Impact Metrics */}
              <div className="pt-2 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {t("Impact Metrics")}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setHomePage({
                        ...homePage,
                        impact_metrics: [
                          ...homePage.impact_metrics,
                          { value: 100, suffix: "+", label: "", detail: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1 text-xs font-semibold text-maroon cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t("Add Metric")}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={t("Section Kicker")}
                    value={homePage.impact_kicker}
                    onChange={(e) =>
                      setHomePage({
                        ...homePage,
                        impact_kicker: e.target.value,
                      })
                    }
                    className="rounded-xl border border-border px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder={t("Section Heading")}
                    value={homePage.impact_heading}
                    onChange={(e) =>
                      setHomePage({
                        ...homePage,
                        impact_heading: e.target.value,
                      })
                    }
                    className="rounded-xl border border-border px-3 py-2 text-sm"
                  />
                </div>
                {homePage.impact_metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-2xl bg-surface/50 p-3"
                  >
                    <input
                      type="number"
                      required
                      value={m.value}
                      onChange={(e) => {
                        const next = [...homePage.impact_metrics];
                        next[idx] = { ...m, value: Number(e.target.value) };
                        setHomePage({ ...homePage, impact_metrics: next });
                      }}
                      className="sm:col-span-2 rounded-xl border border-border bg-white px-2.5 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="+"
                      value={m.suffix}
                      onChange={(e) => {
                        const next = [...homePage.impact_metrics];
                        next[idx] = { ...m, suffix: e.target.value };
                        setHomePage({ ...homePage, impact_metrics: next });
                      }}
                      className="sm:col-span-1 rounded-xl border border-border bg-white px-2 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Label"
                      value={m.label}
                      onChange={(e) => {
                        const next = [...homePage.impact_metrics];
                        next[idx] = { ...m, label: e.target.value };
                        setHomePage({ ...homePage, impact_metrics: next });
                      }}
                      className="sm:col-span-4 rounded-xl border border-border bg-white px-2.5 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Detail"
                      value={m.detail}
                      onChange={(e) => {
                        const next = [...homePage.impact_metrics];
                        next[idx] = { ...m, detail: e.target.value };
                        setHomePage({ ...homePage, impact_metrics: next });
                      }}
                      className="sm:col-span-4 rounded-xl border border-border bg-white px-2.5 py-2 text-xs"
                    />
                    {homePage.impact_metrics.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setHomePage({
                            ...homePage,
                            impact_metrics: homePage.impact_metrics.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="sm:col-span-1 p-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Bottom CTA Banner */}
              <div className="pt-2 border-t border-border space-y-3">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("Bottom Call-To-Action Card")}
                </h3>
                <input
                  type="text"
                  placeholder={t("Badge Text")}
                  value={homePage.cta_badge}
                  onChange={(e) =>
                    setHomePage({ ...homePage, cta_badge: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t("CTA Heading")}
                  value={homePage.cta_heading}
                  onChange={(e) =>
                    setHomePage({ ...homePage, cta_heading: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder={t("CTA Description")}
                  value={homePage.cta_description}
                  onChange={(e) =>
                    setHomePage({
                      ...homePage,
                      cta_description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* 3. ABOUT, PRESIDENT & OBJECTIVES */}
          {activeSection === "about_ngo" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("About NGO / About Us")}
                </h3>
                <input
                  type="text"
                  placeholder={t("Kicker")}
                  value={aboutNgo.kicker || ""}
                  onChange={(e) =>
                    setAboutNgo({ ...aboutNgo, kicker: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t("Headline")}
                  value={aboutNgo.headline}
                  onChange={(e) =>
                    setAboutNgo({ ...aboutNgo, headline: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder={t("Introduction")}
                  value={aboutNgo.intro}
                  onChange={(e) =>
                    setAboutNgo({ ...aboutNgo, intro: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder={t("Banner Image Caption")}
                  value={aboutNgo.banner_caption || ""}
                  onChange={(e) =>
                    setAboutNgo({ ...aboutNgo, banner_caption: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    required
                    rows={2}
                    placeholder={t("Mission")}
                    value={aboutNgo.mission}
                    onChange={(e) =>
                      setAboutNgo({ ...aboutNgo, mission: e.target.value })
                    }
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder={t("Vision")}
                    value={aboutNgo.vision}
                    onChange={(e) =>
                      setAboutNgo({ ...aboutNgo, vision: e.target.value })
                    }
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                </div>
                <HindiFieldsSection>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={t("Hindi Kicker")}
                      value={aboutNgo.kicker_hi || ""}
                      onChange={(e) =>
                        setAboutNgo({ ...aboutNgo, kicker_hi: e.target.value })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t("Hindi Headline")}
                      value={aboutNgo.headline_hi || ""}
                      onChange={(e) =>
                        setAboutNgo({ ...aboutNgo, headline_hi: e.target.value })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder={t("Hindi Intro")}
                    value={aboutNgo.intro_hi || ""}
                    onChange={(e) =>
                      setAboutNgo({ ...aboutNgo, intro_hi: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      rows={2}
                      placeholder={t("Hindi Mission")}
                      value={aboutNgo.mission_hi || ""}
                      onChange={(e) =>
                        setAboutNgo({ ...aboutNgo, mission_hi: e.target.value })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder={t("Hindi Vision")}
                      value={aboutNgo.vision_hi || ""}
                      onChange={(e) =>
                        setAboutNgo({ ...aboutNgo, vision_hi: e.target.value })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                </HindiFieldsSection>
              </div>

              {/* Guiding Pillars */}
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {t("Guiding Pillars")}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setAboutNgo({
                        ...aboutNgo,
                        pillars: [
                          ...(aboutNgo.pillars || []),
                          { title: "", description: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1 text-xs font-semibold text-maroon cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t("Add Pillar")}
                  </button>
                </div>
                {(aboutNgo.pillars || []).map((pillar, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start rounded-2xl bg-surface/50 p-3"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Pillar Title"
                      value={pillar.title}
                      onChange={(e) => {
                        const next = [...(aboutNgo.pillars || [])];
                        next[idx] = { ...pillar, title: e.target.value };
                        setAboutNgo({ ...aboutNgo, pillars: next });
                      }}
                      className="sm:col-span-4 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Description"
                      value={pillar.description}
                      onChange={(e) => {
                        const next = [...(aboutNgo.pillars || [])];
                        next[idx] = { ...pillar, description: e.target.value };
                        setAboutNgo({ ...aboutNgo, pillars: next });
                      }}
                      className="sm:col-span-7 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAboutNgo({
                          ...aboutNgo,
                          pillars: (aboutNgo.pillars || []).filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="sm:col-span-1 p-2 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* President's Message */}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("President's Message")}
                </h3>
                <div className="flex items-center gap-4">
                  <img
                    src={
                      presidentPreview ||
                      presidentMessage.photo_path ||
                      "/images/trust-logo.jpg"
                    }
                    alt={presidentMessage.name}
                    className="h-16 w-16 rounded-2xl object-cover border border-border"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-border px-3.5 py-1.5 text-xs font-semibold text-maroon cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {t("Change President Photo")}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setPresidentPhoto(file);
                        if (file) setPresidentPreview(URL.createObjectURL(file));
                      }}
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Title"
                    value={presidentMessage.title}
                    onChange={(e) =>
                      setPresidentMessage({
                        ...presidentMessage,
                        title: e.target.value,
                      })
                    }
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Headline"
                  value={presidentMessage.headline}
                  onChange={(e) =>
                    setPresidentMessage({
                      ...presidentMessage,
                      headline: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Message"
                  value={presidentMessage.message}
                  onChange={(e) =>
                    setPresidentMessage({
                      ...presidentMessage,
                      message: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <HindiFieldsSection>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={t("Hindi Name")}
                      value={presidentMessage.name_hi || ""}
                      onChange={(e) =>
                        setPresidentMessage({
                          ...presidentMessage,
                          name_hi: e.target.value,
                        })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t("Hindi Designation")}
                      value={presidentMessage.title_hi || ""}
                      onChange={(e) =>
                        setPresidentMessage({
                          ...presidentMessage,
                          title_hi: e.target.value,
                        })
                      }
                      className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder={t("Hindi Headline")}
                    value={presidentMessage.headline_hi || ""}
                    onChange={(e) =>
                      setPresidentMessage({
                        ...presidentMessage,
                        headline_hi: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    placeholder={t("Hindi Message")}
                    value={presidentMessage.message_hi || ""}
                    onChange={(e) =>
                      setPresidentMessage({
                        ...presidentMessage,
                        message_hi: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm"
                  />
                </HindiFieldsSection>
              </div>

              {/* Objectives */}
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {t("Our Objectives")}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setObjectives([
                        ...objectives,
                        { title: "", description: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1 text-xs font-semibold text-maroon cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t("Add Objective")}
                  </button>
                </div>
                {objectives.map((obj, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start rounded-2xl bg-surface/50 p-3"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Objective Title"
                      value={obj.title}
                      onChange={(e) => {
                        const next = [...objectives];
                        next[idx] = { ...obj, title: e.target.value };
                        setObjectives(next);
                      }}
                      className="sm:col-span-4 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Description"
                      value={obj.description}
                      onChange={(e) => {
                        const next = [...objectives];
                        next[idx] = { ...obj, description: e.target.value };
                        setObjectives(next);
                      }}
                      className="sm:col-span-7 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                    {objectives.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setObjectives(objectives.filter((_, i) => i !== idx))
                        }
                        className="sm:col-span-1 p-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <input
                      type="text"
                      placeholder={t("Hindi Title")}
                      value={obj.title_hi || ""}
                      onChange={(e) => {
                        const next = [...objectives];
                        next[idx] = { ...obj, title_hi: e.target.value };
                        setObjectives(next);
                      }}
                      className="sm:col-span-4 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder={t("Hindi Description")}
                      value={obj.description_hi || ""}
                      onChange={(e) => {
                        const next = [...objectives];
                        next[idx] = { ...obj, description_hi: e.target.value };
                        setObjectives(next);
                      }}
                      className="sm:col-span-7 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. TRUST IDENTITY & DARSHAN */}
          {activeSection === "trust_identity" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Trust Name"
                  value={trustIdentity.name}
                  onChange={(e) =>
                    setTrustIdentity({ ...trustIdentity, name: e.target.value })
                  }
                  className="rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Short Name"
                  value={trustIdentity.short_name}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      short_name: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Hindi Name"
                  value={trustIdentity.hindi_name}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      hindi_name: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Invocation Banner"
                  value={trustIdentity.invocation}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      invocation: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                placeholder="Top Strip Tagline"
                value={trustIdentity.tagline}
                onChange={(e) =>
                  setTrustIdentity({
                    ...trustIdentity,
                    tagline: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />

              <textarea
                required
                rows={2}
                placeholder="Footer / Global Description"
                value={trustIdentity.description}
                onChange={(e) =>
                  setTrustIdentity({
                    ...trustIdentity,
                    description: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Phone"
                  value={trustIdentity.phone}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      phone: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={trustIdentity.email}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      email: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Office Hours"
                  value={trustIdentity.office_hours}
                  onChange={(e) =>
                    setTrustIdentity({
                      ...trustIdentity,
                      office_hours: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Full Address Line"
                value={trustIdentity.address_full}
                onChange={(e) =>
                  setTrustIdentity({
                    ...trustIdentity,
                    address_full: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
              />

              {/* Darshan Timings */}
              <div className="pt-3 border-t border-border space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {t("Daily Darshan & Aarti Timings")}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setTrustIdentity({
                        ...trustIdentity,
                        darshan_timings: [
                          ...trustIdentity.darshan_timings,
                          { label: "", time: "" },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1 text-xs font-semibold text-maroon cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t("Add Slot")}
                  </button>
                </div>
                {trustIdentity.darshan_timings.map((slot, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Slot Label"
                      value={slot.label}
                      onChange={(e) => {
                        const next = [...trustIdentity.darshan_timings];
                        next[idx] = { ...slot, label: e.target.value };
                        setTrustIdentity({
                          ...trustIdentity,
                          darshan_timings: next,
                        });
                      }}
                      className="sm:col-span-6 rounded-xl border border-border px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Time"
                      value={slot.time}
                      onChange={(e) => {
                        const next = [...trustIdentity.darshan_timings];
                        next[idx] = { ...slot, time: e.target.value };
                        setTrustIdentity({
                          ...trustIdentity,
                          darshan_timings: next,
                        });
                      }}
                      className="sm:col-span-5 rounded-xl border border-border px-3 py-2 text-xs"
                    />
                    {trustIdentity.darshan_timings.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setTrustIdentity({
                            ...trustIdentity,
                            darshan_timings:
                              trustIdentity.darshan_timings.filter(
                                (_, i) => i !== idx
                              ),
                          })
                        }
                        className="sm:col-span-1 p-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. ALL PAGE HEADERS */}
          {activeSection === "pages_copy" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1.5">
                  {t("Select Page to Edit")}
                </label>
                <select
                  value={selectedPageKey}
                  onChange={(e) => setSelectedPageKey(e.target.value)}
                  className="w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-maroon"
                >
                  {Object.entries(PAGE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Eyebrow / Kicker")}
                </label>
                <input
                  type="text"
                  value={currentPageCopy.kicker}
                  onChange={(e) =>
                    setPagesCopy({
                      ...pagesCopy,
                      [selectedPageKey]: {
                        ...currentPageCopy,
                        kicker: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Main Page Heading (H1)")}
                </label>
                <input
                  type="text"
                  value={currentPageCopy.heading}
                  onChange={(e) =>
                    setPagesCopy({
                      ...pagesCopy,
                      [selectedPageKey]: {
                        ...currentPageCopy,
                        heading: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-maroon mb-1">
                  {t("Page Subtitle / Intro Paragraph")}
                </label>
                <textarea
                  rows={3}
                  value={currentPageCopy.subtitle}
                  onChange={(e) =>
                    setPagesCopy({
                      ...pagesCopy,
                      [selectedPageKey]: {
                        ...currentPageCopy,
                        subtitle: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* 6. TRANSPARENCY & LEGAL */}
          {activeSection === "transparency_legal" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nature of Activities"
                  value={legal.nature_of_activities}
                  onChange={(e) =>
                    setLegal({ ...legal, nature_of_activities: e.target.value })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Trust PAN"
                  value={legal.pan}
                  onChange={(e) => setLegal({ ...legal, pan: e.target.value })}
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Validity Period"
                  value={legal.validity_period}
                  onChange={(e) =>
                    setLegal({ ...legal, validity_period: e.target.value })
                  }
                  className="rounded-xl border border-border px-3 py-2 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-maroon cursor-pointer">
                <input
                  type="checkbox"
                  checked={legal.show_pan_publicly}
                  onChange={(e) =>
                    setLegal({ ...legal, show_pan_publicly: e.target.checked })
                  }
                />
                {t("Show full PAN publicly (uncheck to mask middle characters)")}
              </label>

              <div className="space-y-3">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("Registrations (Form No. 106)")}
                </h3>
                {legal.registrations.map((reg, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-surface/50 p-4 space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Title"
                        value={reg.title}
                        onChange={(e) => {
                          const next = [...legal.registrations];
                          next[idx] = { ...reg, title: e.target.value };
                          setLegal({ ...legal, registrations: next });
                        }}
                        className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Form"
                        value={reg.form}
                        onChange={(e) => {
                          const next = [...legal.registrations];
                          next[idx] = { ...reg, form: e.target.value };
                          setLegal({ ...legal, registrations: next });
                        }}
                        className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="URN"
                        value={reg.urn}
                        onChange={(e) => {
                          const next = [...legal.registrations];
                          next[idx] = { ...reg, urn: e.target.value };
                          setLegal({ ...legal, registrations: next });
                        }}
                        className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="DIN"
                        value={reg.din}
                        onChange={(e) => {
                          const next = [...legal.registrations];
                          next[idx] = { ...reg, din: e.target.value };
                          setLegal({ ...legal, registrations: next });
                        }}
                        className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Purpose"
                      value={reg.purpose}
                      onChange={(e) => {
                        const next = [...legal.registrations];
                        next[idx] = { ...reg, purpose: e.target.value };
                        setLegal({ ...legal, registrations: next });
                      }}
                      className="w-full rounded-xl border border-border bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("Statutory Commitments (one per line)")}
                </h3>
                <textarea
                  rows={4}
                  value={legal.commitments.join("\n")}
                  onChange={(e) =>
                    setLegal({
                      ...legal,
                      commitments: e.target.value.split("\n"),
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-xs"
                />
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="Annual Reports Heading"
                  value={legal.annual_reports_heading}
                  onChange={(e) =>
                    setLegal({
                      ...legal,
                      annual_reports_heading: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Annual Reports Description"
                  value={legal.annual_reports_body}
                  onChange={(e) =>
                    setLegal({ ...legal, annual_reports_body: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* 7. SOCIAL & MAP */}
          {activeSection === "social_map" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    setSocialLinks({
                      ...socialLinks,
                      instagram: e.target.value,
                    })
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
                  placeholder="WhatsApp URL (wa.me/...)"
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

              <div className="pt-3 border-t border-border space-y-3">
                <h3 className="font-serif text-base font-bold text-maroon">
                  {t("Google Map Location")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Map Location Label"
                    value={mapLocation.label || ""}
                    onChange={(e) =>
                      setMapLocation({ ...mapLocation, label: e.target.value })
                    }
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Landmark"
                    value={mapLocation.landmark || ""}
                    onChange={(e) =>
                      setMapLocation({
                        ...mapLocation,
                        landmark: e.target.value,
                      })
                    }
                    className="rounded-xl border border-border px-3.5 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Google Maps Embed URL"
                  value={mapLocation.embed_url || ""}
                  onChange={(e) =>
                    setMapLocation({
                      ...mapLocation,
                      embed_url: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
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
                  className="w-full rounded-xl border border-border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* 8. DONATION & EMAIL SETTINGS */}
          {activeSection === "donation_settings" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              {/* Official UPI QR Code Upload */}
              <div className="rounded-2xl border border-border bg-surface/50 p-5 space-y-4">
                <div>
                  <h3 className="font-serif text-base font-bold text-maroon">
                    {t("Official UPI QR Code Image")}
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {t("Upload your bank/UPI scanner QR image (JPG, PNG, or WebP, max 4 MB). When uploaded, donors can scan this official QR on the Donate page alongside the Razorpay payment gateway option.")}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <div className="h-32 w-32 shrink-0 rounded-2xl border border-border bg-white p-2 flex items-center justify-center overflow-hidden">
                    {upiQrPreviewUrl ? (
                      <img
                        src={upiQrPreviewUrl}
                        alt={t("Official UPI QR preview")}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="text-center text-[11px] text-muted space-y-1">
                        <ImageIcon className="h-6 w-6 mx-auto opacity-50" />
                        <span>{t("No QR Uploaded")}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <label className="inline-flex items-center gap-2 rounded-full bg-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-primary cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      {upiQrPreviewUrl
                        ? t("Replace QR Image")
                        : t("Upload QR Image")}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setUpiQrFile(file);
                        }}
                      />
                    </label>
                    {upiQrFile && (
                      <div className="text-xs text-emerald-700 font-medium">
                        {t("Ready to publish:")} {upiQrFile.name}
                      </div>
                    )}
                    {upiQrPreviewUrl && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setUpiQrFile(null);
                            setDonationSettings({
                              ...donationSettings,
                              upi_qr_path: "",
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t("Remove uploaded QR")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 9. LEGAL & COMPLIANCE POLICIES */}
          {activeSection === "legal_policies" && (
            <div className="space-y-6">
              {(
                [
                  { key: "terms_and_conditions", route: "/terms-and-conditions" },
                  { key: "privacy_policy", route: "/privacy-policy" },
                  { key: "refund_policy", route: "/refund-policy" },
                  { key: "disclaimer", route: "/disclaimer" },
                ] as const
              ).map(({ key, route }) => {
                const entry = legalPolicies[key];
                const updateEntry = (patch: Partial<typeof entry>) =>
                  setLegalPolicies({
                    ...legalPolicies,
                    [key]: { ...entry, ...patch },
                  });

                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-border/80 bg-surface/30 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-base font-bold text-maroon">
                        {t(entry.title)}
                      </span>
                      <span className="font-mono text-[11px] text-primary">
                        {route}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder={t("Policy Title (English)")}
                        value={entry.title}
                        onChange={(e) => updateEntry({ title: e.target.value })}
                        className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder={t("Policy Title (Hindi)")}
                        value={entry.title_hi || ""}
                        onChange={(e) =>
                          updateEntry({ title_hi: e.target.value })
                        }
                        className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="date"
                        value={entry.last_updated || ""}
                        onChange={(e) =>
                          updateEntry({ last_updated: e.target.value })
                        }
                        className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <textarea
                      rows={4}
                      placeholder={t("Policy Content (English)")}
                      value={entry.content}
                      onChange={(e) => updateEntry({ content: e.target.value })}
                      className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      placeholder={t("Policy Content (Hindi)")}
                      value={entry.content_hi || ""}
                      onChange={(e) =>
                        updateEntry({ content_hi: e.target.value })
                      }
                      className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </BaseForm>
      </div>
    </PortalLayout>
  );
}
