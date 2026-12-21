import type { ComponentType, FormEvent, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

export type BaseFormVariant = "card" | "highlight" | "plain";
export type BaseFormSubmitPlacement = "bottom" | "header" | "full" | "none";
export type BaseFormSubmitVariant = "primary" | "maroon" | "emerald";

interface BaseFormProps {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isDirty: boolean;
  isSubmitting?: boolean;
  submitLabel: string;
  submittingLabel?: string;
  submitIcon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  submitVariant?: BaseFormSubmitVariant;
  submitPlacement?: BaseFormSubmitPlacement;
  submitClassName?: string;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  headerAction?: ReactNode;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  validationBanner?: string | null;
  variant?: BaseFormVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BaseFormVariant, string> = {
  card: "rounded-3xl border border-border bg-white p-6 space-y-4 shadow-xs",
  highlight: "rounded-3xl border border-amber-300 bg-white p-6 space-y-4 shadow-xs",
  plain: "",
};

const SUBMIT_VARIANT_CLASSES: Record<BaseFormSubmitVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover disabled:hover:bg-primary",
  maroon: "bg-maroon text-white hover:bg-primary disabled:hover:bg-maroon",
  emerald:
    "bg-emerald-600 text-white hover:bg-emerald-700 disabled:hover:bg-emerald-600",
};

interface SubmitButtonProps {
  isDirty: boolean;
  isSubmitting?: boolean;
  submitLabel: string;
  submittingLabel?: string;
  submitIcon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  submitVariant?: BaseFormSubmitVariant;
  fullWidth?: boolean;
  className?: string;
}

export function FormSubmitButton({
  isDirty,
  isSubmitting = false,
  submitLabel,
  submittingLabel,
  submitIcon: SubmitIcon,
  submitVariant = "primary",
  fullWidth = false,
  className = "",
}: SubmitButtonProps) {
  const { t } = useTranslation();
  const isDisabled = !isDirty || isSubmitting;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      title={
        !isDirty && !isSubmitting
          ? t("Make a change to enable saving")
          : undefined
      }
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition-all shadow-xs ${
        fullWidth ? "w-full py-3 text-sm font-bold" : ""
      } ${SUBMIT_VARIANT_CLASSES[submitVariant]} ${
        isDisabled
          ? "opacity-45 cursor-not-allowed shadow-none"
          : "cursor-pointer"
      } ${className}`}
    >
      {SubmitIcon && <SubmitIcon className="h-4 w-4 shrink-0" aria-hidden={true} />}
      <span>{isSubmitting && submittingLabel ? submittingLabel : submitLabel}</span>
    </button>
  );
}

export function BaseForm({
  onSubmit,
  isDirty,
  isSubmitting = false,
  submitLabel,
  submittingLabel,
  submitIcon,
  submitVariant = "primary",
  submitPlacement = "bottom",
  submitClassName = "",
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  headerAction,
  footerLeft,
  footerRight,
  validationBanner,
  variant = "card",
  className = "",
  children,
}: BaseFormProps) {
  const showHeader = Boolean(
    title || subtitle || eyebrow || headerAction || submitPlacement === "header"
  );
  const showFooter =
    submitPlacement === "bottom" ||
    submitPlacement === "full" ||
    Boolean(footerLeft || footerRight);

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {showHeader && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            headerAction || submitPlacement === "header" || subtitle
              ? "pb-3 border-b border-border"
              : ""
          }`}
        >
          <div className="flex items-start gap-2.5">
            {Icon && (
              <Icon
                className="h-5 w-5 text-primary mt-0.5 shrink-0"
                aria-hidden={true}
              />
            )}
            <div>
              {eyebrow && (
                <span className="block text-[11px] font-bold uppercase tracking-widest text-primary">
                  {eyebrow}
                </span>
              )}
              {title && (
                <h2 className="font-serif text-lg sm:text-xl font-bold text-maroon">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-muted mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {headerAction}
            {submitPlacement === "header" && (
              <FormSubmitButton
                isDirty={isDirty}
                isSubmitting={isSubmitting}
                submitLabel={submitLabel}
                submittingLabel={submittingLabel}
                submitIcon={submitIcon}
                submitVariant={submitVariant}
                className={submitClassName}
              />
            )}
          </div>
        </div>
      )}

      {validationBanner && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden={true} />
          <span>{validationBanner}</span>
        </div>
      )}

      {children}

      {showFooter && (
        <div
          className={`flex flex-wrap items-center gap-3 ${
            footerLeft ? "justify-between" : ""
          }`}
        >
          {footerLeft && <div className="flex flex-wrap items-center gap-4">{footerLeft}</div>}

          {(submitPlacement === "bottom" || submitPlacement === "full" || footerRight) && (
            <div
              className={`flex flex-wrap items-center gap-2.5 ${
                submitPlacement === "full" ? "w-full" : ""
              }`}
            >
              {footerRight}
              {(submitPlacement === "bottom" || submitPlacement === "full") && (
                <FormSubmitButton
                  isDirty={isDirty}
                  isSubmitting={isSubmitting}
                  submitLabel={submitLabel}
                  submittingLabel={submittingLabel}
                  submitIcon={submitIcon}
                  submitVariant={submitVariant}
                  fullWidth={submitPlacement === "full"}
                  className={submitClassName}
                />
              )}
            </div>
          )}
        </div>
      )}
    </form>
  );
}

interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  className?: string;
  labelClassName?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  className = "",
  labelClassName = "block text-xs font-bold uppercase tracking-wider text-maroon mb-1.5",
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className={labelClassName}>
          {label}
          {required && <span className="text-red-600 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
