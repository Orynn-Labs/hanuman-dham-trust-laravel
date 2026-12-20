import { Head, router } from "@inertiajs/react";
import { CheckCircle2, XCircle } from "lucide-react";
import { PortalLayout } from "@/Layouts/PortalLayout";
import { useTranslation } from "@/i18n/useTranslation";

interface ApplicationRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  membership_tier: string;
  seva_interest?: string | null;
  occupation?: string | null;
  photo_path?: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  user?: {
    member_profile?: {
      membership_number: string;
    } | null;
  } | null;
}

interface AdminApplicationsProps {
  applications: ApplicationRow[];
}

export default function AdminMembershipApplications({
  applications,
}: AdminApplicationsProps) {
  const { t } = useTranslation();
  const approve = (id: number, tier: string) => {
    router.post(`/admin/membership-applications/${id}/approve`, {
      designation: tier,
      issue_id_card: true,
    });
  };

  const reject = (id: number) => {
    router.post(`/admin/membership-applications/${id}/reject`, {
      admin_remarks: "Application declined by Trust committee.",
    });
  };

  return (
    <PortalLayout portal="admin" title="Membership Applications">
      <Head title={t("Membership Applications")} />

      <div className="space-y-4">
        {applications.length === 0 ? (
          <div className="rounded-3xl border border-border bg-white p-10 text-center text-sm text-muted">
            {t("No membership applications submitted yet.")}
          </div>
        ) : (
          applications.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-border bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start gap-4">
                <img
                  src={app.photo_path || "/images/trust-logo.jpg"}
                  alt={app.name}
                  className="h-16 w-14 rounded-xl object-cover border border-border shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg font-bold text-maroon">
                      {app.name}
                    </h2>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {t(app.membership_tier)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        app.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : app.status === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t(app.status)}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    {app.email} • {app.phone} • {app.city}, {app.state}
                  </p>
                  {app.seva_interest && (
                    <p className="text-xs text-foreground/80">
                      {t("Seva Interest:")} <strong>{app.seva_interest}</strong>
                    </p>
                  )}
                  {app.user?.member_profile?.membership_number && (
                    <p className="text-xs font-mono font-bold text-emerald-700">
                      {t("Member ID:")} {app.user.member_profile.membership_number}
                    </p>
                  )}
                </div>
              </div>

              {app.status === "pending" && (
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => approve(app.id, app.membership_tier)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t("Approve & Issue ID Card")}
                  </button>
                  <button
                    type="button"
                    onClick={() => reject(app.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    {t("Reject")}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </PortalLayout>
  );
}
