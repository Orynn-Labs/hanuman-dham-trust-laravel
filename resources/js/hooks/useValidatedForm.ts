import { FormEvent, useCallback, useMemo, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";

export type TranslateFn = (
  key: string,
  params?: Record<string, string | number>
) => string;

export type FieldValidator<TValue = unknown, TValues = Record<string, unknown>> = (
  value: TValue,
  values: TValues,
  t: TranslateFn
) => string | null;

export type FileValidator = (file: File | null, t: TranslateFn) => string | null;

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (typeof a === "object" && typeof b === "object") {
    const recA = a as Record<string, unknown>;
    const recB = b as Record<string, unknown>;
    const keysA = Object.keys(recA);
    const keysB = Object.keys(recB);
    if (keysA.length !== keysB.length) return false;
    return keysA.every(
      (k) => Object.prototype.hasOwnProperty.call(recB, k) && deepEqual(recA[k], recB[k])
    );
  }
  return false;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;
const PINCODE_REGEX = /^\d{6}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/i;
const YOUTUBE_REGEX = /(youtube\.com|youtu\.be)/i;

export const validators = {
  required<TValues = Record<string, unknown>>(
    messageKey = "This field is required."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      if (value === null || value === undefined) return t(messageKey);
      if (typeof value === "string" && value.trim() === "") return t(messageKey);
      return null;
    };
  },

  minLength<TValues = Record<string, unknown>>(
    min: number,
    messageKey = "Must be at least :min characters."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      return str.length < min ? t(messageKey, { min }) : null;
    };
  },

  maxLength<TValues = Record<string, unknown>>(
    max: number,
    messageKey = "Must not exceed :max characters."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "");
      return str.length > max ? t(messageKey, { max }) : null;
    };
  },

  email<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid email address."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      return EMAIL_REGEX.test(str) ? null : t(messageKey);
    };
  },

  phone<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid phone number (at least 10 digits)."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      const digits = str.replace(/\D/g, "");
      if (!PHONE_ALLOWED_REGEX.test(str) || digits.length < 10 || digits.length > 15) {
        return t(messageKey);
      }
      return null;
    };
  },

  pincode<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid 6-digit pincode."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      return PINCODE_REGEX.test(str) ? null : t(messageKey);
    };
  },

  pan<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid 10-character PAN (e.g. ABCDE1234F)."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      return PAN_REGEX.test(str) ? null : t(messageKey);
    };
  },

  youtubeUrl<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid YouTube URL (youtube.com or youtu.be)."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      try {
        const parsed = new URL(str);
        if (!["http:", "https:"].includes(parsed.protocol) || !YOUTUBE_REGEX.test(parsed.hostname)) {
          return t(messageKey);
        }
        return null;
      } catch {
        return t(messageKey);
      }
    };
  },

  url<TValues = Record<string, unknown>>(
    messageKey = "Please enter a valid URL starting with http:// or https://."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      if (str.startsWith("/")) return null;
      try {
        const parsed = new URL(str);
        return ["http:", "https:"].includes(parsed.protocol) ? null : t(messageKey);
      } catch {
        return t(messageKey);
      }
    };
  },

  minNumber<TValues = Record<string, unknown>>(
    min: number,
    messageKey = "Value must be at least :min."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      const num = Number(str);
      if (!Number.isFinite(num) || num < min) {
        return t(messageKey, { min });
      }
      return null;
    };
  },

  maxNumber<TValues = Record<string, unknown>>(
    max: number,
    messageKey = "Value must not exceed :max."
  ): FieldValidator<unknown, TValues> {
    return (value, _values, t) => {
      const str = String(value ?? "").trim();
      if (str === "") return null;
      const num = Number(str);
      if (!Number.isFinite(num) || num > max) {
        return t(messageKey, { max });
      }
      return null;
    };
  },

  compose<TValues = Record<string, unknown>>(
    ...rules: Array<FieldValidator<unknown, TValues>>
  ): FieldValidator<unknown, TValues> {
    return (value, values, t) => {
      for (const rule of rules) {
        const msg = rule(value, values, t);
        if (msg) return msg;
      }
      return null;
    };
  },

  imageFile(maxMb = 4, required = false): FileValidator {
    return (file, t) => {
      if (!file) {
        return required ? t("Please select an image file.") : null;
      }
      if (!file.type.startsWith("image/")) {
        return t("Only image files (JPG, PNG, WebP) are allowed.");
      }
      if (file.size > maxMb * 1024 * 1024) {
        return t("Image size must not exceed :max MB.", { max: maxMb });
      }
      return null;
    };
  },

  clippingFile(maxMb = 6, required = false): FileValidator {
    return (file, t) => {
      if (!file) {
        return required ? t("Please select an image or PDF file.") : null;
      }
      const isAllowed =
        file.type.startsWith("image/") || file.type === "application/pdf";
      if (!isAllowed) {
        return t("Only image or PDF files are allowed.");
      }
      if (file.size > maxMb * 1024 * 1024) {
        return t("File size must not exceed :max MB.", { max: maxMb });
      }
      return null;
    };
  },
};

export interface UseValidatedFormOptions<TValues extends Record<string, unknown>> {
  initialValues: TValues;
  rules?: Partial<Record<keyof TValues, FieldValidator<unknown, TValues>>>;
  fileRules?: Record<string, FileValidator>;
  validate?: (
    values: TValues,
    files: Record<string, File | null>,
    t: TranslateFn
  ) => Record<string, string>;
  serverErrors?: Record<string, string>;
}

export function useValidatedForm<TValues extends Record<string, unknown>>({
  initialValues,
  rules,
  fileRules,
  validate,
  serverErrors,
}: UseValidatedFormOptions<TValues>) {
  const { t } = useTranslation();

  const [baseline, setBaseline] = useState<TValues>(initialValues);
  const [values, setValuesState] = useState<TValues>(initialValues);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [clearedServerFields, setClearedServerFields] = useState<Record<string, boolean>>({});
  const [resetKey, setResetKey] = useState(0);

  const computeErrors = useCallback(
    (
      nextValues: TValues,
      nextFiles: Record<string, File | null>
    ): Record<string, string> => {
      const nextErrors: Record<string, string> = {};

      if (rules) {
        for (const key of Object.keys(rules) as Array<keyof TValues>) {
          const rule = rules[key];
          if (!rule) continue;
          const msg = rule(nextValues[key], nextValues, t);
          if (msg) nextErrors[String(key)] = msg;
        }
      }

      if (fileRules) {
        for (const key of Object.keys(fileRules)) {
          const rule = fileRules[key];
          if (!rule) continue;
          const msg = rule(nextFiles[key] ?? null, t);
          if (msg) nextErrors[key] = msg;
        }
      }

      if (validate) {
        const extra = validate(nextValues, nextFiles, t);
        for (const [k, msg] of Object.entries(extra)) {
          if (msg && !nextErrors[k]) {
            nextErrors[k] = msg;
          }
        }
      }

      return nextErrors;
    },
    [rules, fileRules, validate, t]
  );

  const clientErrors = useMemo(
    () => computeErrors(values, files),
    [computeErrors, values, files]
  );

  const isDirty = useMemo(() => {
    const valuesChanged = !deepEqual(values, baseline);
    const filesChanged = Object.values(files).some(
      (f) => f !== null && f !== undefined
    );
    return valuesChanged || filesChanged;
  }, [values, baseline, files]);

  const setValue = useCallback(
    <K extends keyof TValues>(field: K, value: TValues[K]) => {
      setValuesState((prev) => ({ ...prev, [field]: value }));
      setClearedServerFields((prev) => ({ ...prev, [String(field)]: true }));
    },
    []
  );

  const setValues = useCallback((patch: Partial<TValues>) => {
    setValuesState((prev) => ({ ...prev, ...patch }));
    const cleared: Record<string, boolean> = {};
    for (const k of Object.keys(patch)) {
      cleared[k] = true;
    }
    setClearedServerFields((prev) => ({ ...prev, ...cleared }));
  }, []);

  const setFile = useCallback((field: string, file: File | null) => {
    setFiles((prev) => ({ ...prev, [field]: file }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setClearedServerFields((prev) => ({ ...prev, [field]: true }));
  }, []);

  const touch = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const reset = useCallback(
    (nextInitial?: TValues) => {
      const target = nextInitial ?? baseline;
      setBaseline(target);
      setValuesState(target);
      setFiles({});
      setTouched({});
      setSubmitted(false);
      setClearedServerFields({});
      setResetKey((k) => k + 1);
    },
    [baseline]
  );

  const rebase = useCallback(
    (nextBaseline?: TValues) => {
      setBaseline(nextBaseline ?? values);
      setFiles({});
      setTouched({});
      setSubmitted(false);
      setClearedServerFields({});
      setResetKey((k) => k + 1);
    },
    [values]
  );

  const error = useCallback(
    (field: string): string | undefined => {
      if ((submitted || touched[field]) && clientErrors[field]) {
        return clientErrors[field];
      }
      if (!clearedServerFields[field] && serverErrors?.[field]) {
        return serverErrors[field];
      }
      return undefined;
    },
    [submitted, touched, clientErrors, clearedServerFields, serverErrors]
  );

  const validationBanner = useMemo(() => {
    if (!submitted) return null;
    const count = Object.keys(clientErrors).length;
    if (count === 0) return null;
    return t("Please review the highlighted fields below before saving.");
  }, [submitted, clientErrors, t]);

  const handleSubmit = useCallback(
    (onValid: (cleanValues: TValues, cleanFiles: Record<string, File | null>) => void) =>
      (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isDirty) return;

        setSubmitted(true);
        const latestErrors = computeErrors(values, files);
        if (Object.keys(latestErrors).length > 0) {
          const markAll: Record<string, boolean> = {};
          for (const key of Object.keys(latestErrors)) {
            markAll[key] = true;
          }
          setTouched((prev) => ({ ...prev, ...markAll }));
          return;
        }

        setClearedServerFields({});
        onValid(values, files);
      },
    [isDirty, computeErrors, values, files]
  );

  const fieldClass = useCallback(
    (
      field: string,
      baseClass = "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-foreground focus:outline-none"
    ) => {
      const hasErr = Boolean(error(field));
      return `${baseClass} ${
        hasErr
          ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200"
          : "border-border focus:border-primary focus:ring-2 focus:ring-primary/15"
      }`;
    },
    [error]
  );

  return {
    values,
    files,
    isDirty,
    submitted,
    resetKey,
    setValue,
    setValues,
    setFile,
    touch,
    reset,
    rebase,
    error,
    validationBanner,
    handleSubmit,
    fieldClass,
  };
}
