import { useState } from "react";
import { Head, usePage } from "@inertiajs/react";
import { Download, Eye, Printer, ShieldAlert } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { TRUST_INFO } from "@/data/trust";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { PdfViewerModal } from "@/Components/PdfViewerModal";
import { IconActionButton, IconActionLink } from "@/Components/IconActionButton";
import { useTranslation } from "@/i18n/useTranslation";
import type { MemberProfileItem, SharedPageProps } from "@/types/trust";

interface MemberIdCardProps {
  profile: MemberProfileItem | null;
  qrDataUri: string | null;
  verifyUrl: string | null;
}

export default function MemberIdCard({
  profile,
  qrDataUri,
  verifyUrl,
}: MemberIdCardProps) {
  const { props } = usePage<SharedPageProps>();
  const { t, locale } = useTranslation();
  const dateLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const user = props.auth?.user;
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  return (
    <PortalLayout portal="member" title="Ready-Made Member ID Card">
      <Head title={t("Member ID Card")} />

      {!profile || profile.id_card_status !== "issued" ? (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-8 text-center space-y-3">
          <ShieldAlert className="h-10 w-10 text-amber-600 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("ID Card Pending Issuance")}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {t("Your membership profile exists, and Trust Administration will issue your ready-made digital & printable ID card shortly.")}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white p-5">
            <div>
              <h2 className="font-serif text-lg font-bold text-maroon">
                {t("Official Identity Card")} ({profile.membership_number})
              </h2>
              <p className="text-xs text-muted">
                {t("Ready-made front & back card with QR verification. Print directly or download PDF.")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <IconActionButton
                icon={Eye}
                label={t("Preview PDF")}
                onClick={() => setShowPdfPreview(true)}
              />
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                {t("Print Card")}
              </button>
              <IconActionLink
                icon={Download}
                label={t("Download PDF")}
                href="/member/id-card/pdf"
                className="bg-primary text-white hover:bg-primary-hover"
              />
            </div>
          </div>

          {/* Front & Back Visual Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            {/* FRONT */}
            <div className="h-full rounded-2xl border-2 border-maroon bg-[#fffbf5] overflow-hidden shadow-lg flex flex-col justify-between">
              <div className="bg-maroon text-amber-100 p-4 min-h-[78px] flex items-center justify-center text-center border-b-4 border-amber-500">
                <div className="flex items-center justify-center gap-2.5">
                  <TrustEmblem className="h-9 w-9 shrink-0" />
                  <div className="text-left">
                    <div className="font-serif text-sm font-bold text-white leading-tight">
                      {TRUST_INFO.name}
                    </div>
                    <div className="text-[10px] text-amber-200">
                      Public Religious &amp; Charitable Trust • Madhinath, Bareilly
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 text-center space-y-3">
                <span className="inline-block rounded-full bg-primary px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  {profile.membership_tier}
                </span>

                <div className="mx-auto h-28 w-24 rounded-xl border-2 border-primary overflow-hidden bg-surface">
                  <img
                    src={profile.photo_path || "/images/trust-logo.jpg"}
                    alt={user?.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="font-serif text-xl font-bold text-maroon">
                    {user?.name}
                  </h3>
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">
                    {profile.designation}
                  </p>
                </div>

                <dl className="text-left text-xs border-t border-border pt-3 space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-muted font-semibold">{t("ID Number")}</dt>
                    <dd className="font-mono font-bold text-maroon">
                      {profile.membership_number}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted font-semibold">{t("Phone")}</dt>
                    <dd className="font-medium">{user?.phone || "N/A"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted font-semibold">{t("Blood Group")}</dt>
                    <dd className="font-medium">{profile.blood_group || "N/A"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted font-semibold">{t("Valid Until")}</dt>
                    <dd className="font-medium">
                      {profile.valid_until
                        ? new Date(profile.valid_until).toLocaleDateString(dateLocale)
                        : t("Lifetime")}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-surface px-5 py-3 border-t border-border flex items-center justify-between text-[10px] text-maroon">
                <span>
                  {t("Issued:")}{" "}
                  {profile.id_card_issued_at
                    ? new Date(profile.id_card_issued_at).toLocaleDateString(dateLocale)
                    : t("Active")}
                </span>
                <span className="font-bold">{t("Authorized Signatory")}</span>
              </div>
            </div>

            {/* BACK */}
            <div className="h-full rounded-2xl border-2 border-maroon bg-[#fffbf5] overflow-hidden shadow-lg flex flex-col justify-between">
              <div className="bg-maroon text-amber-100 p-4 min-h-[78px] flex flex-col items-center justify-center text-center border-b-4 border-amber-500">
                <div className="font-serif text-sm font-bold text-white">
                  {t("IDENTITY VERIFICATION & DETAILS")}
                </div>
                <div className="text-[11px] font-mono text-amber-200">
                  {profile.membership_number}
                </div>
              </div>

              <div className="p-6 text-center space-y-4">
                {qrDataUri && (
                  <div className="inline-block rounded-xl border border-border bg-white p-2.5">
                    <img
                      src={qrDataUri}
                      alt="Verify Member QR"
                      className="h-28 w-28 mx-auto"
                    />
                  </div>
                )}
                <p className="text-[11px] text-muted">
                  {t("Scan QR or visit")}{" "}
                  <span className="font-mono text-maroon break-all">{verifyUrl}</span>
                </p>

                <dl className="text-left text-xs border-t border-border pt-3 space-y-1.5">
                  <div>
                    <dt className="text-muted font-semibold">{t("Father / Spouse")}</dt>
                    <dd className="font-medium">
                      {profile.father_or_spouse_name || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted font-semibold">{t("Address")}</dt>
                    <dd className="font-medium">
                      {[profile.address, profile.city, profile.state, profile.pincode]
                        .filter(Boolean)
                        .join(", ") || "Bareilly, Uttar Pradesh"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-surface px-5 py-3 border-t border-border text-center text-[10px] text-maroon">
                Reg. u/s 332(8) &amp; 354(4) • {TRUST_INFO.address.full}
              </div>
            </div>
          </div>
        </div>
      )}

      <PdfViewerModal
        document={
          showPdfPreview && profile
            ? {
                title: `${t("Official Identity Card")} (${profile.membership_number})`,
                subtitle: `${user?.name || ""} • ${profile.designation}`,
                previewUrl: "/member/id-card/pdf?preview=1",
                downloadUrl: "/member/id-card/pdf",
              }
            : null
        }
        onClose={() => setShowPdfPreview(false)}
      />
    </PortalLayout>
  );
}
