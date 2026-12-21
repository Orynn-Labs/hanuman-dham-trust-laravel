import { useCallback, useMemo, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  Heart,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { FormField } from "@/Components/BaseForm";
import { CampaignProgressBar } from "@/Components/CampaignProgressBar";
import { dispatchToast } from "@/Components/FlashToaster";
import { TRUST_INFO } from "@/data/trust";
import { PROGRAMS } from "@/data/programs";
import { useTranslation } from "@/i18n/useTranslation";
import { getCsrfToken, loadRazorpayScript } from "@/lib/razorpay";
import type { SharedPageProps } from "@/types/trust";

const PRESET_AMOUNTS = [501, 1100, 2500, 5100, 11000];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;
const PAN_REGEX = /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/;

type DonateFieldName =
  | "amount"
  | "cause"
  | "donor_name"
  | "donor_email"
  | "donor_phone"
  | "donor_city"
  | "donor_pan"
  | "transaction_ref";

function getImpactNote(amount: number): string {
  if (amount >= 11000) {
    return "Supports a full community Mangalwar Bhandara or major Mahotsav Annadan seva.";
  }
  if (amount >= 5100) {
    return "Helps fund festival prasad, Vedic shiksha kits for multiple students, and Gau Seva.";
  }
  if (amount >= 2500) {
    return "Sponsors nutritious sattvic Annadan meals for dozens of devotees and families.";
  }
  if (amount >= 1100) {
    return "Contributes to daily Nitya Pooja, winter blankets, or school stationery supplies.";
  }
  return "Supports daily temple diya/prasad seva and ongoing charitable outreach.";
}

interface VerifiedPaymentResult {
  donation_id: number;
  receipt_number: string;
  amount: number;
  frequency: string;
  cause: string;
  payment_mode: string;
  payment_id: string;
  transaction_ref?: string | null;
  verify_url: string;
  receipt_pdf_url?: string;
}

interface DonateInteractiveProps {
  initialAmount?: number;
  initialCause?: string;
  razorpay?: {
    enabled: boolean;
    keyId: string | null;
    currency: string;
  };
}

export function DonateInteractive({
  initialAmount = 1100,
  initialCause = "General Trust Fund (Seva & Welfare)",
  razorpay,
}: DonateInteractiveProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const serverErrors = (props.errors ?? {}) as Record<string, string>;
  const donationSettings = props.siteSettings?.donation_settings;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;
  const campaignPrograms = programList.filter(
    (p) => Boolean(p.goalAmount && p.goalAmount > 0)
  );
  const user = props.auth?.user;
  const razorpayEnabled = Boolean(razorpay?.enabled && razorpay?.keyId);
  const adminQrPath = (donationSettings?.upi_qr_path ?? "").trim();
  const hasAdminQr = adminQrPath !== "";

  const [paymentTab, setPaymentTab] = useState<"online" | "manual">(
    razorpayEnabled ? "online" : "manual"
  );
  const [amount, setAmount] = useState<number>(
    Number.isFinite(initialAmount) && initialAmount > 0 ? initialAmount : 1100
  );
  const [customAmount, setCustomAmount] = useState<string>(
    PRESET_AMOUNTS.includes(initialAmount) ? "" : String(initialAmount)
  );
  const [frequency, setFrequency] = useState<"One-Time" | "Monthly">("One-Time");
  const [cause, setCause] = useState<string>(initialCause);

  const [donorName, setDonorName] = useState<string>(user?.name ?? "");
  const [donorEmail, setDonorEmail] = useState<string>(user?.email ?? "");
  const [donorPhone, setDonorPhone] = useState<string>(user?.phone ?? "");
  const [donorCity, setDonorCity] = useState<string>("");
  const [donorPan, setDonorPan] = useState<string>("");
  const [transactionRef, setTransactionRef] = useState<string>("");
  const [showInDonorList, setShowInDonorList] = useState<boolean>(true);
  const [hideAmountPublicly, setHideAmountPublicly] = useState<boolean>(false);

  const [touched, setTouched] = useState<Partial<Record<DonateFieldName, boolean>>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [localServerErrors, setLocalServerErrors] = useState<
    Partial<Record<DonateFieldName, string>>
  >({});
  const [clearedServerFields, setClearedServerFields] = useState<
    Partial<Record<DonateFieldName, boolean>>
  >({});

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "creating_order" | "checkout_open" | "verifying"
  >("idle");
  const [verifiedReceipt, setVerifiedReceipt] =
    useState<VerifiedPaymentResult | null>(null);

  const isOnlineTab = paymentTab === "online";
  const selectedCampaign = campaignPrograms.find((p) => p.title === cause);

  const rawEffectiveAmount =
    customAmount.trim() !== "" ? Number(customAmount) : amount;
  const effectiveAmount =
    Number.isFinite(rawEffectiveAmount) && rawEffectiveAmount > 0
      ? Math.round(rawEffectiveAmount)
      : 0;

  const pledgeResult = props.flash?.pledge;

  const upiId = donationSettings?.upi_id || TRUST_INFO.donationDetails.upiId;
  const accountName =
    donationSettings?.account_name || TRUST_INFO.donationDetails.accountName;
  const bankName =
    donationSettings?.bank_name || TRUST_INFO.donationDetails.bankName;
  const accountNumber =
    donationSettings?.account_number || TRUST_INFO.donationDetails.accountNumber;
  const ifscCode =
    donationSettings?.ifsc_code || TRUST_INFO.donationDetails.ifscCode;

  const upiDeepLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: upiId,
      pn: accountName,
      cu: "INR",
      tn: cause.slice(0, 50),
    });
    if (effectiveAmount >= 1) {
      params.set("am", effectiveAmount.toFixed(2));
    }
    return `upi://pay?${params.toString()}`;
  }, [upiId, accountName, cause, effectiveAmount]);

  const markTouched = (field: DonateFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const clearFieldServerError = (field: DonateFieldName) => {
    setClearedServerFields((prev) => ({ ...prev, [field]: true }));
    setLocalServerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateAll = useCallback((): Partial<Record<DonateFieldName, string>> => {
    const errs: Partial<Record<DonateFieldName, string>> = {};

    if (customAmount.trim() !== "") {
      const parsed = Number(customAmount);
      if (!Number.isFinite(parsed) || parsed < 101) {
        errs.amount = t("Please enter a donation amount of at least ₹101.");
      } else if (parsed > 10000000) {
        errs.amount = t("Maximum single contribution is ₹1,00,00,000.");
      }
    } else if (!Number.isFinite(amount) || amount < 101) {
      errs.amount = t("Please enter a donation amount of at least ₹101.");
    }

    if (!cause.trim()) {
      errs.cause = t("Please select a seva or cause.");
    }

    if (donorName.trim().length < 2) {
      errs.donor_name = t(
        "Please enter your full name (at least 2 characters) for the official receipt."
      );
    }

    if (!donorEmail.trim()) {
      errs.donor_email = t(
        "Please enter your email address to receive your PDF receipt."
      );
    } else if (!EMAIL_REGEX.test(donorEmail.trim())) {
      errs.donor_email = t("Please enter a valid email address.");
    }

    const phoneStr = donorPhone.trim();
    const phoneDigits = phoneStr.replace(/\D/g, "");
    if (!phoneStr) {
      errs.donor_phone = t("Please enter your phone or WhatsApp number.");
    } else if (
      !PHONE_ALLOWED_REGEX.test(phoneStr) ||
      phoneDigits.length < 10 ||
      phoneDigits.length > 15
    ) {
      errs.donor_phone = t(
        "Please enter a valid phone number (at least 10 digits)."
      );
    }

    if (donorPan.trim() !== "" && !PAN_REGEX.test(donorPan.trim())) {
      errs.donor_pan = t(
        "Please enter a valid 10-character PAN (e.g. ABCDE1234F)."
      );
    }

    if (
      !isOnlineTab &&
      transactionRef.trim() !== "" &&
      transactionRef.trim().length < 4
    ) {
      errs.transaction_ref = t(
        "Please enter a valid UPI / NEFT reference (at least 4 characters)."
      );
    }

    return errs;
  }, [
    amount,
    cause,
    customAmount,
    donorEmail,
    donorName,
    donorPan,
    donorPhone,
    isOnlineTab,
    t,
    transactionRef,
  ]);

  const clientErrors = validateAll();

  const fieldError = (field: DonateFieldName): string | null => {
    if (localServerErrors[field]) {
      return localServerErrors[field] ?? null;
    }
    if (!clearedServerFields[field] && serverErrors[field]) {
      return serverErrors[field];
    }
    if ((hasSubmitted || touched[field]) && clientErrors[field]) {
      return clientErrors[field] ?? null;
    }
    return null;
  };

  const inputClass = (field: DonateFieldName, extra = "") => {
    const err = Boolean(fieldError(field));
    return `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 transition-colors ${
      err
        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
        : "border-border focus:border-primary focus:ring-primary/20"
    } ${extra}`.trim();
  };

  const focusFirstError = (errs: Partial<Record<DonateFieldName, string>>) => {
    const order: DonateFieldName[] = [
      "amount",
      "cause",
      "donor_name",
      "donor_email",
      "donor_phone",
      "donor_city",
      "donor_pan",
      "transaction_ref",
    ];
    const first = order.find((key) => Boolean(errs[key]));
    if (!first) return;
    const el = document.getElementById(`donate-${first}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => el.focus({ preventScroll: true }), 150);
    }
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      dispatchToast({
        variant: "success",
        title: t("Copied"),
        message: t("UPI ID :upi copied to clipboard.", { upi: value }),
        duration: 3000,
      });
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
      dispatchToast({
        variant: "error",
        message: t("Unable to copy automatically. Please copy the UPI ID manually."),
      });
    }
  };

  const jsonPost = async <T,>(url: string, body: Record<string, unknown>) => {
    const csrf = getCsrfToken();
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
        ...(csrf ? { "X-CSRF-TOKEN": csrf } : {}),
      },
      body: JSON.stringify(body),
    });

    let data: T & { message?: string; errors?: Record<string, string[]> };
    try {
      data = await res.json();
    } catch {
      data = {} as T & { message?: string; errors?: Record<string, string[]> };
    }

    return { ok: res.ok, status: res.status, data };
  };

  const reportFailure = async (
    donationId: number,
    orderId: string,
    payload: {
      error_code?: string;
      error_reason?: string;
      error_description?: string;
      payment_id?: string;
    }
  ) => {
    try {
      await jsonPost("/donate/razorpay/failed", {
        donation_id: donationId,
        razorpay_order_id: orderId,
        ...payload,
      });
    } catch {
      // Non-blocking telemetry
    }
  };

  const handleRazorpayPay = async () => {
    if (!razorpayEnabled) {
      const msg = t(
        "Online Payment Gateway (Razorpay) is currently being activated. Please switch to Scan UPI QR / Bank Transfer to complete your offering right now."
      );
      dispatchToast({
        variant: "warning",
        title: t("Gateway Not Active Yet"),
        message: msg,
        duration: 6000,
      });
      return;
    }

    setHasSubmitted(true);
    setVerifiedReceipt(null);
    setClearedServerFields({});
    setLocalServerErrors({});

    const errs = validateAll();
    if (Object.keys(errs).length > 0) {
      const count = Object.keys(errs).length;
      const msg =
        count === 1
          ? Object.values(errs)[0]!
          : t("Please fix the :count highlighted fields before proceeding.", {
              count,
            });
      dispatchToast({
        variant: "error",
        title: t("Check Form Details"),
        message: msg,
      });
      focusFirstError(errs);
      return;
    }

    setSubmitting(true);
    setPaymentStatus("creating_order");
    let checkoutOpened = false;

    dispatchToast({
      variant: "info",
      title: t("Preparing Checkout"),
      message: t("Creating secure Razorpay payment order for ₹:amount...", {
        amount: effectiveAmount.toLocaleString("en-IN"),
      }),
      duration: 3000,
    });

    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        dispatchToast({
          variant: "error",
          title: t("Checkout Unavailable"),
          message: t(
            "Unable to load Razorpay Checkout. Please check your internet connection or use Direct UPI transfer."
          ),
        });
        return;
      }

      const orderRes = await jsonPost<{
        donation_id: number;
        order_id: string;
        amount: number;
        currency: string;
        key_id: string;
        name: string;
        description: string;
        image?: string;
        prefill?: { name?: string; email?: string; contact?: string };
        notes?: Record<string, string>;
      }>("/donate/razorpay/order", {
        amount: effectiveAmount,
        frequency,
        cause,
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim(),
        donor_phone: donorPhone.trim(),
        donor_city: donorCity.trim() || null,
        donor_pan: donorPan.trim() ? donorPan.trim().toUpperCase() : null,
        show_in_donor_list: showInDonorList,
        hide_amount_publicly: hideAmountPublicly,
      });

      if (!orderRes.ok || !orderRes.data.order_id) {
        const mappedErrors: Partial<Record<DonateFieldName, string>> = {};
        if (orderRes.data.errors) {
          Object.entries(orderRes.data.errors).forEach(([key, messages]) => {
            if (messages?.[0]) {
              mappedErrors[key as DonateFieldName] = messages[0];
            }
          });
          setLocalServerErrors(mappedErrors);
          focusFirstError(mappedErrors);
        }

        const firstErr = Object.values(mappedErrors)[0] ?? null;
        dispatchToast({
          variant: "error",
          title: t("Order Failed"),
          message:
            firstErr ||
            orderRes.data.message ||
            t("Unable to initiate online payment. Please try again."),
        });
        return;
      }

      const order = orderRes.data;
      let handledTerminalEvent = false;

      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        image: order.image,
        order_id: order.order_id,
        prefill: order.prefill,
        notes: order.notes,
        theme: { color: "#c2410c" },
        modal: {
          ondismiss: () => {
            if (!handledTerminalEvent) {
              void reportFailure(order.donation_id, order.order_id, {
                error_reason: "checkout_dismissed",
                error_description: "Donor closed the checkout window.",
              });
              dispatchToast({
                variant: "warning",
                title: t("Payment Cancelled"),
                message: t(
                  "Payment checkout was closed before completion. You can try again anytime."
                ),
              });
              setSubmitting(false);
              setPaymentStatus("idle");
            }
          },
        },
        handler: async (response) => {
          handledTerminalEvent = true;
          setPaymentStatus("verifying");
          setSubmitting(true);

          dispatchToast({
            variant: "info",
            title: t("Verifying Payment"),
            message: t("Confirming payment signature and issuing your receipt..."),
            duration: 3500,
          });

          try {
            const verifyRes = await jsonPost<VerifiedPaymentResult>(
              "/donate/razorpay/verify",
              {
                donation_id: order.donation_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (!verifyRes.ok || !verifyRes.data.receipt_number) {
              dispatchToast({
                variant: "error",
                title: t("Verification Failed"),
                message:
                  verifyRes.data.message ||
                  t(
                    "Payment verification failed. If money was debited, please contact the Trust office with your payment ID: :id",
                    { id: response.razorpay_payment_id }
                  ),
                duration: 8000,
              });
            } else {
              setVerifiedReceipt(verifyRes.data);
              dispatchToast({
                variant: "success",
                title: t("Payment Verified"),
                message: t(
                  "Thank you! Official receipt :receipt has been issued and emailed.",
                  { receipt: verifyRes.data.receipt_number }
                ),
                duration: 7000,
              });
            }
          } catch {
            dispatchToast({
              variant: "error",
              title: t("Verification Error"),
              message: t(
                "Network error while verifying payment. Please keep Payment ID :id and check your email shortly.",
                { id: response.razorpay_payment_id }
              ),
              duration: 8000,
            });
          } finally {
            setSubmitting(false);
            setPaymentStatus("idle");
          }
        },
      });

      rzp.on("payment.failed", (failure) => {
        handledTerminalEvent = true;
        const err = failure.error ?? {};
        void reportFailure(order.donation_id, order.order_id, {
          error_code: err.code,
          error_reason: err.reason,
          error_description: err.description,
          payment_id: err.metadata?.payment_id,
        });
        dispatchToast({
          variant: "error",
          title: t("Payment Failed"),
          message:
            err.description ||
            t(
              "Payment failed at the bank/UPI gateway. No receipt was issued. Please try again."
            ),
          duration: 7000,
        });
        setSubmitting(false);
        setPaymentStatus("idle");
      });

      checkoutOpened = true;
      setPaymentStatus("checkout_open");
      dispatchToast({
        variant: "info",
        title: t("Razorpay Opened"),
        message: t("Complete your payment in the Razorpay checkout window."),
        duration: 4000,
      });
      rzp.open();
    } catch {
      dispatchToast({
        variant: "error",
        title: t("Connection Error"),
        message: t(
          "Could not connect to the payment service. Please try again or use Direct UPI transfer."
        ),
      });
    } finally {
      if (!checkoutOpened) {
        setSubmitting(false);
        setPaymentStatus("idle");
      }
    }
  };

  const handleConfirmPledge = () => {
    setHasSubmitted(true);
    setClearedServerFields({});
    setLocalServerErrors({});

    const errs = validateAll();
    if (Object.keys(errs).length > 0) {
      const count = Object.keys(errs).length;
      const msg =
        count === 1
          ? Object.values(errs)[0]!
          : t("Please fix the :count highlighted fields before submitting.", {
              count,
            });
      dispatchToast({
        variant: "error",
        title: t("Check Form Details"),
        message: msg,
      });
      focusFirstError(errs);
      return;
    }

    setSubmitting(true);
    dispatchToast({
      variant: "info",
      title: t("Submitting Sankalp"),
      message: t("Recording your contribution pledge of ₹:amount...", {
        amount: effectiveAmount.toLocaleString("en-IN"),
      }),
      duration: 3000,
    });

    router.post(
      "/donate/pledge",
      {
        amount: effectiveAmount,
        frequency,
        cause,
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim(),
        donor_phone: donorPhone.trim(),
        donor_city: donorCity.trim() || null,
        donor_pan: donorPan.trim() ? donorPan.trim().toUpperCase() : null,
        transaction_ref: transactionRef.trim() || null,
        show_in_donor_list: showInDonorList,
        hide_amount_publicly: hideAmountPublicly,
      },
      {
        preserveScroll: true,
        onError: (errors) => {
          const firstErr = Object.values(errors)[0] ?? null;
          dispatchToast({
            variant: "error",
            title: t("Submission Failed"),
            message:
              firstErr ||
              t("Please review the highlighted fields and try again."),
          });
          focusFirstError(errors as Partial<Record<DonateFieldName, string>>);
        },
        onSuccess: () => {
          setTransactionRef("");
          setTouched({});
          setHasSubmitted(false);
        },
        onFinish: () => setSubmitting(false),
      }
    );
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Seva Amount, Cause & Donor Info for Section 354(4) Receipt */}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (isOnlineTab) {
            void handleRazorpayPay();
          } else {
            handleConfirmPledge();
          }
        }}
        className="lg:col-span-7 flex flex-col rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
          <div>
            <h2 className="font-serif text-2xl font-bold text-maroon">
              {t("Choose Your Seva Contribution")}
            </h2>
            <p className="text-sm text-muted mt-1">
              {t("Select a preset offering or enter any custom INR amount.")}
            </p>
          </div>

          <div
            role="group"
            aria-label={t("Contribution frequency")}
            className="inline-flex rounded-full bg-surface p-1 border border-border"
          >
            {(["One-Time", "Monthly"] as const).map((mode) => {
              const disabledForGateway = mode === "Monthly" && isOnlineTab;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={disabledForGateway}
                  title={
                    disabledForGateway
                      ? t("Monthly pledges are recorded via Direct UPI / Bank Transfer")
                      : undefined
                  }
                  onClick={() => setFrequency(mode)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    disabledForGateway
                      ? "text-muted/50 cursor-not-allowed"
                      : frequency === mode
                      ? "bg-primary text-white shadow-xs cursor-pointer"
                      : "text-maroon hover:text-primary cursor-pointer"
                  }`}
                >
                  {t(mode)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment Method Selector (Always Visible: Razorpay Gateway vs Admin/UPI QR) */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-maroon">
            {t("Choose Payment Option")}
          </div>
          <div
            role="tablist"
            aria-label={t("Payment method")}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isOnlineTab}
              onClick={() => {
                setPaymentTab("online");
                setFrequency("One-Time");
                setClearedServerFields({});
                setLocalServerErrors({});
                dispatchToast({
                  variant: razorpayEnabled ? "info" : "warning",
                  title: t("Online Payment Gateway"),
                  message: razorpayEnabled
                    ? t("Razorpay selected — pay instantly via UPI, Card, or NetBanking.")
                    : t("Razorpay is not activated yet. You can switch to Scan UPI QR / Bank Transfer anytime."),
                  duration: 3000,
                });
              }}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                isOnlineTab
                  ? "border-primary bg-surface/80 shadow-xs ring-2 ring-primary/15"
                  : "border-border bg-white hover:border-primary/40"
              }`}
            >
              <div
                className={`mt-0.5 rounded-xl p-2 ${
                  isOnlineTab ? "bg-primary text-white" : "bg-surface text-primary"
                }`}
              >
                <CreditCard className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-maroon">
                    {t("Payment Gateway (Razorpay)")}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      razorpayEnabled
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {razorpayEnabled ? t("Live") : t("Setup Pending")}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-muted leading-snug">
                  {t("Instant UPI, Card & NetBanking with auto PDF receipt.")}
                </p>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={!isOnlineTab}
              onClick={() => {
                setPaymentTab("manual");
                setClearedServerFields({});
                setLocalServerErrors({});
                dispatchToast({
                  variant: "info",
                  title: t("Scan UPI QR / Bank Transfer"),
                  message: hasAdminQr
                    ? t("Scan the official Trust QR code and submit your reference below.")
                    : t("Scan the UPI QR code or transfer via bank and submit your pledge below."),
                  duration: 3000,
                });
              }}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                !isOnlineTab
                  ? "border-primary bg-surface/80 shadow-xs ring-2 ring-primary/15"
                  : "border-border bg-white hover:border-primary/40"
              }`}
            >
              <div
                className={`mt-0.5 rounded-xl p-2 ${
                  !isOnlineTab ? "bg-primary text-white" : "bg-surface text-primary"
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-maroon">
                    {t("UPI QR / Bank Transfer")}
                  </span>
                  {hasAdminQr && (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase text-maroon">
                      {t("Official QR")}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-muted leading-snug">
                  {t("Scan QR directly in GPay/PhonePe/Paytm & confirm UTR.")}
                </p>
              </div>
            </button>
          </div>
        </div>

        {isOnlineTab && !razorpayEnabled && (
          <div
            role="status"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                {t("Online Payment Gateway is currently being activated. Please use the UPI QR / Bank Transfer option to donate right now.")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPaymentTab("manual");
              }}
              className="shrink-0 rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary cursor-pointer"
            >
              {t("Switch to UPI QR")}
            </button>
          </div>
        )}

        {/* Preset Amounts */}
        <FormField
          label={t("Select Amount (INR)")}
          htmlFor="donate-amount"
          required
          error={fieldError("amount")}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-1">
            {PRESET_AMOUNTS.map((preset) => {
              const isSelected = customAmount === "" && amount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(preset);
                    setCustomAmount("");
                    clearFieldServerError("amount");
                    markTouched("amount");
                  }}
                  className={`rounded-xl border px-4 py-3 text-base font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary text-white shadow-sm"
                      : "border-border bg-surface/60 text-maroon hover:border-primary/50"
                  }`}
                >
                  ₹{preset.toLocaleString("en-IN")}
                </button>
              );
            })}
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">
                ₹
              </span>
              <input
                id="donate-amount"
                type="number"
                min={101}
                max={10000000}
                placeholder={t("Custom")}
                aria-label={t("Custom contribution amount in INR")}
                aria-invalid={Boolean(fieldError("amount"))}
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  clearFieldServerError("amount");
                }}
                onBlur={() => markTouched("amount")}
                className={inputClass(
                  "amount",
                  "pl-8 pr-3 py-3 font-semibold placeholder:text-muted"
                )}
              />
            </div>
          </div>
        </FormField>

        {/* Cause Selection */}
        <FormField
          label={t("Dedicate Contribution Toward")}
          htmlFor="donate-cause"
          required
          error={fieldError("cause")}
        >
          <select
            id="donate-cause"
            value={cause}
            onChange={(e) => {
              setCause(e.target.value);
              clearFieldServerError("cause");
            }}
            onBlur={() => markTouched("cause")}
            className={inputClass("cause", "py-3 font-medium")}
          >
            <option value="General Trust Fund (Seva & Welfare)">
              {t("General Trust Fund (Seva & Welfare)")}
            </option>
            {programList.map((program) => (
              <option key={program.slug} value={program.title}>
                {program.title}
              </option>
            ))}
          </select>
        </FormField>

        {selectedCampaign && selectedCampaign.goalAmount && (
          <CampaignProgressBar
            goalAmount={selectedCampaign.goalAmount}
            raisedAmount={selectedCampaign.raisedAmount ?? 0}
            donorCount={selectedCampaign.donorCount ?? 0}
          />
        )}

        {campaignPrograms.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-maroon">
              {t("Active Fundraising Campaigns")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {campaignPrograms.map((camp) => (
                <div
                  key={camp.slug}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    cause === camp.title
                      ? "border-primary bg-surface/60"
                      : "border-border bg-white"
                  }`}
                >
                  <div className="font-serif text-sm font-bold text-maroon mb-2">
                    {camp.title}
                  </div>
                  <CampaignProgressBar
                    goalAmount={camp.goalAmount ?? 0}
                    raisedAmount={camp.raisedAmount ?? 0}
                    donorCount={camp.donorCount ?? 0}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCause(camp.title);
                      if (camp.suggestedSevaInr > 0) {
                        setAmount(camp.suggestedSevaInr);
                        setCustomAmount("");
                        clearFieldServerError("amount");
                      }
                      dispatchToast({
                        variant: "info",
                        message: t("Selected campaign: :title", {
                          title: camp.title,
                        }),
                        duration: 2500,
                      });
                    }}
                    className={`mt-2.5 w-full rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      cause === camp.title
                        ? "bg-primary text-white"
                        : "bg-surface text-maroon hover:bg-surface-strong"
                    }`}
                  >
                    {cause === camp.title
                      ? t("Selected Campaign")
                      : t("Select This Cause")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Donor Details for Official Receipt & Email */}
        <div className="rounded-2xl border border-border bg-surface/40 p-5 space-y-4">
          <div>
            <h3 className="font-serif text-base font-bold text-maroon">
              {t("Donor Details (for Official Receipt & Email)")}
            </h3>
            <p className="text-xs text-muted">
              {isOnlineTab
                ? t("Your official Section 354(4) QR-verified PDF receipt is generated and emailed automatically upon payment.")
                : t("Provide your details & UPI/bank reference so we can email your verified Section 354(4) Donation Receipt.")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField
              label={t("Donor Full Name")}
              htmlFor="donate-donor_name"
              required
              error={fieldError("donor_name")}
              labelClassName="block text-[11px] font-semibold text-maroon mb-1"
            >
              <input
                id="donate-donor_name"
                type="text"
                autoComplete="name"
                placeholder={t("e.g. Rajesh Sharma")}
                aria-invalid={Boolean(fieldError("donor_name"))}
                value={donorName}
                onChange={(e) => {
                  setDonorName(e.target.value);
                  clearFieldServerError("donor_name");
                }}
                onBlur={() => markTouched("donor_name")}
                className={inputClass("donor_name")}
              />
            </FormField>

            <FormField
              label={t("Email Address (for PDF receipt)")}
              htmlFor="donate-donor_email"
              required
              error={fieldError("donor_email")}
              labelClassName="block text-[11px] font-semibold text-maroon mb-1"
            >
              <input
                id="donate-donor_email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldError("donor_email"))}
                value={donorEmail}
                onChange={(e) => {
                  setDonorEmail(e.target.value);
                  clearFieldServerError("donor_email");
                }}
                onBlur={() => markTouched("donor_email")}
                className={inputClass("donor_email")}
              />
            </FormField>

            <FormField
              label={t("Phone / WhatsApp")}
              htmlFor="donate-donor_phone"
              required
              error={fieldError("donor_phone")}
              labelClassName="block text-[11px] font-semibold text-maroon mb-1"
            >
              <input
                id="donate-donor_phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98XXX XXXXX"
                aria-invalid={Boolean(fieldError("donor_phone"))}
                value={donorPhone}
                onChange={(e) => {
                  setDonorPhone(e.target.value);
                  clearFieldServerError("donor_phone");
                }}
                onBlur={() => markTouched("donor_phone")}
                className={inputClass("donor_phone")}
              />
            </FormField>

            <FormField
              label={t("City")}
              htmlFor="donate-donor_city"
              error={fieldError("donor_city")}
              labelClassName="block text-[11px] font-semibold text-maroon mb-1"
            >
              <input
                id="donate-donor_city"
                type="text"
                autoComplete="address-level2"
                placeholder={t("e.g. Bareilly")}
                value={donorCity}
                onChange={(e) => {
                  setDonorCity(e.target.value);
                  clearFieldServerError("donor_city");
                }}
                onBlur={() => markTouched("donor_city")}
                className={inputClass("donor_city")}
              />
            </FormField>

            <FormField
              label={t("PAN Number (optional for 354(4))")}
              htmlFor="donate-donor_pan"
              error={fieldError("donor_pan")}
              className={isOnlineTab ? "sm:col-span-2" : ""}
              labelClassName="block text-[11px] font-semibold text-maroon mb-1"
            >
              <input
                id="donate-donor_pan"
                type="text"
                maxLength={10}
                placeholder="ABCDE1234F"
                aria-invalid={Boolean(fieldError("donor_pan"))}
                value={donorPan}
                onChange={(e) => {
                  setDonorPan(e.target.value.toUpperCase());
                  clearFieldServerError("donor_pan");
                }}
                onBlur={() => markTouched("donor_pan")}
                className={inputClass("donor_pan", "uppercase")}
              />
            </FormField>

            {!isOnlineTab && (
              <FormField
                label={t("UPI / NEFT Transaction Ref (if paid)")}
                htmlFor="donate-transaction_ref"
                error={fieldError("transaction_ref")}
                hint={t("Optional — helps our office verify your transfer faster.")}
                labelClassName="block text-[11px] font-semibold text-maroon mb-1"
              >
                <input
                  id="donate-transaction_ref"
                  type="text"
                  placeholder={t("12-digit UTR / Ref No.")}
                  aria-invalid={Boolean(fieldError("transaction_ref"))}
                  value={transactionRef}
                  onChange={(e) => {
                    setTransactionRef(e.target.value);
                    clearFieldServerError("transaction_ref");
                  }}
                  onBlur={() => markTouched("transaction_ref")}
                  className={inputClass("transaction_ref")}
                />
              </FormField>
            )}
          </div>
          <div className="flex flex-wrap gap-5 pt-1 text-xs text-maroon">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInDonorList}
                onChange={(e) => setShowInDonorList(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              {t("Display my name in public List of Donors")}
            </label>
            {showInDonorList && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideAmountPublicly}
                  onChange={(e) => setHideAmountPublicly(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                {t("Hide contribution amount publicly")}
              </label>
            )}
          </div>
        </div>

        {/* Live Impact Box */}
        <div className="rounded-2xl bg-surface border border-border/80 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {t("Estimated Impact")} • {t(frequency)} ₹
            {effectiveAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-maroon font-medium">
            {t(getImpactNote(effectiveAmount))}
          </p>
        </div>

        {/* Payment CTA */}
        <div className="space-y-4">
          {isOnlineTab ? (
            <>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                )}
                {paymentStatus === "creating_order"
                  ? t("Preparing Secure Checkout...")
                  : paymentStatus === "verifying"
                  ? t("Verifying Payment & Issuing Receipt...")
                  : paymentStatus === "checkout_open"
                  ? t("Complete Payment in Razorpay Window...")
                  : !razorpayEnabled
                  ? t("Razorpay Gateway Not Active Yet")
                  : t("Pay ₹:amount Online (UPI / Card / NetBanking)", {
                      amount: effectiveAmount.toLocaleString("en-IN"),
                    })}
              </button>
              <p className="text-center text-[11px] text-muted">
                {t("Secured by Razorpay • Supports GPay, PhonePe, Paytm, BHIM UPI, Cards & NetBanking • Instant QR-verified PDF receipt")}
              </p>
            </>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Heart className="h-5 w-5" aria-hidden="true" />
              )}
              {submitting
                ? t("Recording Sankalp...")
                : t("Confirm Seva Sankalp (₹:amount)", {
                    amount: effectiveAmount.toLocaleString("en-IN"),
                  })}
            </button>
          )}

          {verifiedReceipt && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950 space-y-3"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-serif text-base font-bold text-emerald-900">
                    {t("Payment Verified — Jai Shri Ram!")}
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-800">
                    {t("Your official Section 354(4) Donation Receipt has been issued and emailed to you.")}
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-white/90 border border-emerald-200 p-3.5 text-xs">
                <div>
                  <dt className="text-emerald-700">{t("Receipt No.")}</dt>
                  <dd className="font-mono font-bold text-maroon">
                    {verifiedReceipt.receipt_number}
                  </dd>
                </div>
                <div>
                  <dt className="text-emerald-700">{t("Amount")}</dt>
                  <dd className="font-bold text-maroon">
                    ₹{verifiedReceipt.amount.toLocaleString("en-IN")} (
                    {t(verifiedReceipt.frequency)})
                  </dd>
                </div>
                <div>
                  <dt className="text-emerald-700">{t("Payment ID")}</dt>
                  <dd className="font-mono text-foreground">
                    {verifiedReceipt.payment_id}
                  </dd>
                </div>
                <div>
                  <dt className="text-emerald-700">{t("Payment Mode")}</dt>
                  <dd className="uppercase font-semibold text-foreground">
                    {verifiedReceipt.payment_mode.replace("_", " ")}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center gap-3">
                {verifiedReceipt.receipt_pdf_url && (
                  <a
                    href={verifiedReceipt.receipt_pdf_url}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t("Download PDF Receipt")}
                  </a>
                )}
                <Link
                  href={verifiedReceipt.verify_url}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  {t("Verify Official Receipt")}
                </Link>
                <button
                  type="button"
                  onClick={() => setVerifiedReceipt(null)}
                  className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                >
                  {t("Make Another Contribution")}
                </button>
              </div>
            </div>
          )}

          {pledgeResult && !verifiedReceipt && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-maroon"
            >
              <strong>
                {t("Sankalp Noted (#:id):", { id: pledgeResult.id })}
              </strong>{" "}
              ₹{pledgeResult.amount.toLocaleString("en-IN")} (
              {t(pledgeResult.frequency)}) — <em>{pledgeResult.cause}</em>.{" "}
              {t("Confirmation email has been dispatched. Once verified by our office, your official Section 354(4) PDF receipt will be emailed to you.")}
            </div>
          )}
        </div>
      </form>

      {/* Right: Direct UPI QR, Bank Transfer, Tax Exemption & Cash Receipt Info */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="rounded-3xl border border-border bg-surface/80 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("Direct UPI & Bank Transfer")}
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            {t("Scan the QR code with any UPI app or transfer via NEFT/IMPS. Enter your transaction reference on the left for faster receipt issuance.")}
          </p>

          {/* Admin-Uploaded Official UPI QR Code */}
          {hasAdminQr ? (
            <div className="mt-5 flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-white p-4 border border-border">
              <img
                src={adminQrPath}
                alt={t("Official Trust UPI QR Code")}
                className="h-32 w-32 shrink-0 rounded-xl border border-border/80 p-1 bg-white object-contain"
              />
              <div className="space-y-2 text-center sm:text-left">
                <div className="text-xs font-bold uppercase tracking-wider text-primary">
                  {t("Official Trust QR")}
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  {t("Scan with GPay, PhonePe, Paytm or BHIM and transfer ₹:amount, then enter your UTR/reference on the left.", {
                    amount: effectiveAmount.toLocaleString("en-IN"),
                  })}
                </p>
                <div>
                  <a
                    href={upiDeepLink}
                    onClick={() => {
                      dispatchToast({
                        variant: "info",
                        title: t("Opening UPI App"),
                        message: t(
                          "After completing payment of ₹:amount, enter your UTR reference on the left and click Confirm.",
                          { amount: effectiveAmount.toLocaleString("en-IN") }
                        ),
                        duration: 5000,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    {t("Open UPI App")}
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl bg-white p-4 border border-dashed border-border space-y-2.5 text-center sm:text-left">
              <div className="text-xs font-bold uppercase tracking-wider text-maroon">
                {t("UPI QR Not Uploaded Yet")}
              </div>
              <p className="text-xs text-muted leading-relaxed">
                {t("Use the UPI ID, Open UPI App button, or bank transfer details below to complete your contribution.")}
              </p>
              <div>
                <a
                  href={upiDeepLink}
                  onClick={() => {
                    dispatchToast({
                      variant: "info",
                      title: t("Opening UPI App"),
                      message: t(
                        "After completing payment of ₹:amount, enter your UTR reference on the left and click Confirm.",
                        { amount: effectiveAmount.toLocaleString("en-IN") }
                      ),
                      duration: 5000,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  {t("Open UPI App")}
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
              </div>
            </div>
          )}

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 border border-border">
              <div>
                <dt className="text-xs text-muted">{t("UPI ID")}</dt>
                <dd className="font-mono font-semibold text-maroon">{upiId}</dd>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("upi", upiId)}
                aria-label={t("Copy UPI ID")}
                className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
              >
                {copiedField === "upi" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" />
                    {t("Copied")}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t("Copy")}
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-white p-4 border border-border space-y-2">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("Account Name")}</dt>
                <dd className="font-semibold text-right text-foreground">
                  {accountName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("Bank")}</dt>
                <dd className="font-medium text-foreground">{bankName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("Account No.")}</dt>
                <dd className="font-mono font-medium text-foreground">
                  {accountNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("IFSC Code")}</dt>
                <dd className="font-mono font-medium text-foreground">
                  {ifscCode}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl bg-maroon text-amber-50 p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="h-6 w-6 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-serif text-lg font-bold text-white">
                {t("Tax-Deduction Eligibility u/s 354(4)")}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                {TRUST_INFO.name} {t("holds provisional approval u/s")}{" "}
                <strong>354(4)</strong> (URN:{" "}
                <span className="font-mono text-amber-200">
                  {TRUST_INFO.legal.registrations[1].urn}
                </span>
                ) {t("valid from")}{" "}
                <strong>{TRUST_INFO.legal.validityPeriod}</strong>.{" "}
                {t("Both online and cash donations receive official serialized receipts.")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between rounded-3xl border border-border bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-start gap-3">
            <FileCheck2
              className="h-6 w-6 text-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-serif text-lg font-bold text-maroon">
                {t("Cash Offerings & Instant Receipts")}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                {t("Visiting the Dham in person at 181, Madhinath, Bareilly? Cash and cheque offerings submitted at the Trust office receive an instant QR-verified Cash Donation Receipt and automated email copy.")}
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
            <Link
              href="/donors"
              className="font-semibold text-primary hover:underline"
            >
              {t("View Public List of Donors →")}
            </Link>
            <Link
              href="/transparency"
              className="font-semibold text-maroon hover:underline"
            >
              {t("Compliance & 354(4) →")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
