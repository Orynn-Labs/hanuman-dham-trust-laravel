import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { IdCard, LogIn } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { TrustEmblem } from "@/Components/TrustEmblem";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function MemberLogin() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      email: "",
      password: "",
      remember: false,
    },
    rules: {
      email: validators.compose(validators.required(), validators.email()),
      password: validators.compose(
        validators.required(),
        validators.minLength(4)
      ),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/member/login", vals, {
      onFinish: () => setSubmitting(false),
    });
  });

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

          <BaseForm
            variant="plain"
            className="space-y-4"
            onSubmit={handleSubmit}
            isDirty={formCtrl.isDirty}
            isSubmitting={submitting}
            submitLabel={t("Sign In to Member Portal")}
            submittingLabel={t("Signing In...")}
            submitIcon={LogIn}
            submitPlacement="full"
            validationBanner={formCtrl.validationBanner}
          >
            <FormField label={t("Member Email")} error={formCtrl.error("email")}>
              <input
                type="email"
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                onBlur={() => formCtrl.touch("email")}
                placeholder="member@hanumandhamtrust.org"
                className={formCtrl.fieldClass("email", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <FormField label={t("Password")} error={formCtrl.error("password")}>
              <input
                type="password"
                value={formCtrl.values.password}
                onChange={(e) => formCtrl.setValue("password", e.target.value)}
                onBlur={() => formCtrl.touch("password")}
                className={formCtrl.fieldClass("password", "w-full rounded-xl border bg-white px-4 py-2.5 text-sm focus:outline-none")}
              />
            </FormField>

            <div className="flex items-center justify-between text-xs text-muted">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formCtrl.values.remember}
                  onChange={(e) =>
                    formCtrl.setValue("remember", e.target.checked)
                  }
                  className="rounded border-border text-primary"
                />
                {t("Keep me signed in")}
              </label>
              <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                {t("Forgot password?")}
              </Link>
            </div>
          </BaseForm>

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
