import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { MailCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

export default function ForgotPassword() {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: { email: "" },
    rules: {
      email: validators.compose(validators.required(), validators.email()),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/forgot-password", vals, {
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <AppLayout>
      <Head title={t("Forgot Password")} />

      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <MailCheck className="h-10 w-10 text-primary mx-auto" />
            <h1 className="font-serif text-2xl font-bold text-maroon">
              {t("Forgot Password")}
            </h1>
            <p className="text-xs sm:text-sm text-muted">
              {t("Enter your registered portal email address and we will send you a password reset link.")}
            </p>
          </div>

          <BaseForm
            variant="plain"
            onSubmit={handleSubmit}
            isDirty={formCtrl.isDirty}
            isSubmitting={submitting}
            submitLabel={t("Send Reset Link")}
            submittingLabel={t("Sending...")}
            submitPlacement="full"
            validationBanner={formCtrl.validationBanner}
          >
            <FormField
              label={t("Email Address")}
              htmlFor="email"
              required
              error={formCtrl.error("email")}
            >
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                onBlur={() => formCtrl.touch("email")}
                placeholder="you@example.com"
                className={formCtrl.fieldClass("email")}
              />
            </FormField>
          </BaseForm>

          <div className="flex justify-between text-xs text-muted pt-2 border-t border-border">
            <Link href="/member/login" className="text-primary hover:underline font-semibold">
              {t("← Member Login")}
            </Link>
            <Link href="/admin/login" className="text-maroon hover:underline font-semibold">
              {t("Admin Login →")}
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
