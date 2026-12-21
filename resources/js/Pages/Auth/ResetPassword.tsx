import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { KeyRound } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm, FormField } from "@/Components/BaseForm";
import { useValidatedForm, validators } from "@/hooks/useValidatedForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { SharedPageProps } from "@/types/trust";

interface ResetPasswordProps {
  token: string;
  email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const [submitting, setSubmitting] = useState(false);

  const formCtrl = useValidatedForm({
    initialValues: {
      token,
      email: email || "",
      password: "",
      password_confirmation: "",
    },
    rules: {
      email: validators.compose(validators.required(), validators.email()),
      password: validators.compose(validators.required(), validators.minLength(8)),
      password_confirmation: validators.required(),
    },
    serverErrors,
  });

  const handleSubmit = formCtrl.handleSubmit((vals) => {
    setSubmitting(true);
    router.post("/reset-password", vals, {
      onFinish: () => setSubmitting(false),
    });
  });

  return (
    <AppLayout>
      <Head title={t("Reset Password")} />

      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <KeyRound className="h-10 w-10 text-primary mx-auto" />
            <h1 className="font-serif text-2xl font-bold text-maroon">
              {t("Reset Your Password")}
            </h1>
            <p className="text-xs sm:text-sm text-muted">
              {t("Choose a strong new password for your Hanuman Dham Trust account.")}
            </p>
          </div>

          <BaseForm
            variant="plain"
            onSubmit={handleSubmit}
            isDirty={formCtrl.isDirty}
            isSubmitting={submitting}
            submitLabel={t("Update Password")}
            submittingLabel={t("Updating...")}
            submitPlacement="full"
            validationBanner={formCtrl.validationBanner}
          >
            <FormField label={t("Email Address")} htmlFor="email" required error={formCtrl.error("email")}>
              <input
                id="email"
                type="email"
                value={formCtrl.values.email}
                onChange={(e) => formCtrl.setValue("email", e.target.value)}
                className={formCtrl.fieldClass("email")}
              />
            </FormField>

            <FormField label={t("New Password")} htmlFor="password" required error={formCtrl.error("password")}>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={formCtrl.values.password}
                onChange={(e) => formCtrl.setValue("password", e.target.value)}
                onBlur={() => formCtrl.touch("password")}
                className={formCtrl.fieldClass("password")}
              />
            </FormField>

            <FormField
              label={t("Confirm New Password")}
              htmlFor="password_confirmation"
              required
              error={formCtrl.error("password_confirmation")}
            >
              <input
                id="password_confirmation"
                type="password"
                autoComplete="new-password"
                value={formCtrl.values.password_confirmation}
                onChange={(e) => formCtrl.setValue("password_confirmation", e.target.value)}
                onBlur={() => formCtrl.touch("password_confirmation")}
                className={formCtrl.fieldClass("password_confirmation")}
              />
            </FormField>
          </BaseForm>
        </div>
      </div>
    </AppLayout>
  );
}
