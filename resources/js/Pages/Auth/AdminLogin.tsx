import { FormEvent, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Lock, ShieldCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function AdminLogin() {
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
      "/admin/login",
      { email, password, remember },
      { onFinish: () => setSubmitting(false) }
    );
  };

  return (
    <AppLayout>
      <Head title={t("Admin Login")} />

      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-md space-y-6">
          <div className="text-center space-y-2">
            <TrustEmblem className="h-14 w-14 mx-auto" />
            <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("Trust Administration")}
            </span>
            <h1 className="font-serif text-2xl font-bold text-maroon">
              {t("Admin Login")}
            </h1>
            <p className="text-xs text-muted">
              {t("Manage members, ID cards, appointment letters, cash & online receipts, notices, and website content.")}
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
                {t("Admin Email")}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hanumandhamtrust.org"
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-maroon px-6 py-3 text-sm font-bold text-white hover:bg-primary transition-colors cursor-pointer disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? t("Signing In...") : t("Sign In to Admin Console")}
            </button>
          </form>

          <div className="pt-4 border-t border-border text-center text-xs text-muted">
            {t("Are you a Trust Member?")}{" "}
            <Link href="/member/login" className="font-semibold text-primary hover:underline">
              {t("Go to Member Login →")}
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
