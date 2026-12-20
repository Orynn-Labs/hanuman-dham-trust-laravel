import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastProps {
  message: string;
  title?: string;
  variant?: ToastVariant;
  duration?: number;
  dismissible?: boolean;
  onClose?: () => void;
  bgClassName?: string;
  borderClassName?: string;
  textClassName?: string;
  className?: string;
}

const VARIANT_CONFIG: Record<
  ToastVariant,
  {
    bg: string;
    border: string;
    text: string;
    iconColor: string;
    progress: string;
    defaultTitle: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    text: "text-emerald-950",
    iconColor: "text-emerald-600",
    progress: "bg-emerald-500",
    defaultTitle: "Success",
    Icon: CheckCircle2,
  },
  error: {
    bg: "bg-red-50",
    border: "border-red-300",
    text: "text-red-950",
    iconColor: "text-red-600",
    progress: "bg-red-500",
    defaultTitle: "Error",
    Icon: AlertCircle,
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-300",
    text: "text-amber-950",
    iconColor: "text-amber-600",
    progress: "bg-amber-500",
    defaultTitle: "Notice",
    Icon: AlertTriangle,
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-300",
    text: "text-blue-950",
    iconColor: "text-blue-600",
    progress: "bg-blue-500",
    defaultTitle: "Information",
    Icon: Info,
  },
};

export function Toast({
  message,
  title,
  variant = "info",
  duration = 5000,
  dismissible = true,
  onClose,
  bgClassName,
  borderClassName,
  textClassName,
  className = "",
}: ToastProps) {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const config = VARIANT_CONFIG[variant];
  const Icon = config.Icon;

  useEffect(() => {
    if (!onClose || duration <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      onClose();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [duration, onClose]);

  const resolvedTitle = title ?? t(config.defaultTitle);

  return (
    <motion.div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      initial={shouldReduceMotion ? false : { opacity: 0, y: -14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.97 }}
      transition={{ duration: 0.2 }}
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border shadow-lg backdrop-blur-sm ${
        bgClassName ?? config.bg
      } ${borderClassName ?? config.border} ${
        textClassName ?? config.text
      } ${className}`}
    >
      <div className="flex items-start gap-3 p-4 pr-10">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          {resolvedTitle && (
            <div className="text-xs font-bold uppercase tracking-wider opacity-85">
              {resolvedTitle}
            </div>
          )}
          <p className="text-sm font-medium leading-snug break-words">
            {message}
          </p>
        </div>

        {dismissible && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Dismiss notification")}
            title={t("Dismiss")}
            className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full opacity-70 transition-all hover:bg-black/10 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {duration > 0 && onClose && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: duration / 1000, ease: "linear" }}
          style={{ transformOrigin: "left" }}
          className={`h-0.5 w-full ${config.progress} opacity-75`}
        />
      )}
    </motion.div>
  );
}
