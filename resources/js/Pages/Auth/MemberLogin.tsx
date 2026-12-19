import { FormEvent, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { IdCard, LogIn } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function MemberLogin() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const errors = (props.errors ?? {}) as Record<string, string>;
  const flashSuccess = props.flash?.success;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    router.post(
      "/member/login",
      { email, password, remember },
      { onFinish: () => setSubmitting(false) }
    );
  };

  return (
    <AppLayout>
      <Head title={t("Member Login")} />

      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-md space-y-6">
          <div className="text-center space-y-2">
            <TrustEmblem className="h-14 w-14 mx-auto" />
            <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-border px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <IdCard className="h-3.5 w-3.5" />
              {t("Member Portal")}
            </span>
            <h1 className="font-serif text-2xl font-bold text-maroon">
              {t("Member Login")}
            </h1>
            <p className="text-xs text-muted">
              {t("Sign in to download your Ready-Made ID Card, Appointment Letters, Notices, and Donation Receipts.")}
            </p>
          </div>

          {flashSuccess && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-900">
              {flashSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Member Email")}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@hanumandhamtrust.org"
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5">
                {t("Password")}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-border text-primary"
              />
              {t("Keep me signed in")}
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? t("Signing In...") : t("Sign In to Member Portal")}
            </button>
          </form>

          <div className="pt-4 border-t border-border flex flex-col gap-2 text-center text-xs text-muted">
            <div>
              {t("Not a member yet?")}{" "}
              <Link href="/membership" className="font-semibold text-primary hover:underline">
                {t("Submit Membership Application Form")}
              </Link>
            </div>
            <div>
              {t("Administrator?")}{" "}
              <Link href="/admin/login" className="font-semibold text-maroon hover:underline">
                {t("Admin Login →")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
