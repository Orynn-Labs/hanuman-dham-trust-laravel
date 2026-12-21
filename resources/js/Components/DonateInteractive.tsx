import { useMemo, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Heart,
  Landmark,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { CampaignProgressBar } from "@/Components/CampaignProgressBar";
import { TRUST_INFO } from "@/data/trust";
import { PROGRAMS } from "@/data/programs";
import { useTranslation } from "@/i18n/useTranslation";
import { getCsrfToken, loadRazorpayScript } from "@/lib/razorpay";
import type { SharedPageProps } from "@/types/trust";

const PRESET_AMOUNTS = [501, 1100, 2500, 5100, 11000];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PAN_REGEX = /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/;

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
  const donationSettings = props.siteSettings?.donation_settings;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;
  const campaignPrograms = programList.filter(
    (p) => Boolean(p.goalAmount && p.goalAmount > 0)
  );
  const user = props.auth?.user;
  const razorpayEnabled = Boolean(razorpay?.enabled && razorpay?.keyId);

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

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "creating_order" | "checkout_open" | "verifying"
  >("idle");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [verifiedReceipt, setVerifiedReceipt] =
    useState<VerifiedPaymentResult | null>(null);

  const selectedCampaign = campaignPrograms.find((p) => p.title === cause);

  const effectiveAmount =
    customAmount.trim() !== "" && Number(customAmount) > 0
      ? Math.round(Number(customAmount))
      : Math.round(amount);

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

  const upiQrUrl = useMemo(() => {
    const params = new URLSearchParams({
      amount: String(effectiveAmount >= 1 ? effectiveAmount : 0),
      cause: cause.slice(0, 50),
    });
    return `/donate/upi-qr?${params.toString()}`;
  }, [effectiveAmount, cause]);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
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
    setPaymentError(null);
    setVerifiedReceipt(null);

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 101) {
      setPaymentError(t("Please enter a donation amount of at least ₹101."));
      return;
    }
    if (donorName.trim().length < 2) {
      setPaymentError(t("Please enter your full name for the official receipt."));
      return;
    }
    if (!EMAIL_REGEX.test(donorEmail.trim())) {
      setPaymentError(
        t("Please enter a valid email address to receive your PDF receipt.")
      );
      return;
    }
    const phoneDigits = donorPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      setPaymentError(t("Please enter a valid 10-digit phone / WhatsApp number."));
      return;
    }
    if (donorPan.trim() !== "" && !PAN_REGEX.test(donorPan.trim())) {
      setPaymentError(
        t("Please enter a valid 10-character PAN (e.g. ABCDE1234F).")
      );
      return;
    }

    setSubmitting(true);
    setPaymentStatus("creating_order");
    let checkoutOpened = false;

    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        setPaymentError(
          t("Unable to load Razorpay Checkout. Please check your internet connection or use Direct UPI transfer.")
        );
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
        const firstErr = orderRes.data.errors
          ? Object.values(orderRes.data.errors)[0]?.[0]
          : null;
        setPaymentError(
          firstErr ||
            orderRes.data.message ||
            t("Unable to initiate online payment. Please try again.")
        );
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
              setPaymentError(
                t("Payment checkout was closed before completion. You can try again anytime.")
              );
              setSubmitting(false);
              setPaymentStatus("idle");
            }
          },
        },
        handler: async (response) => {
          handledTerminalEvent = true;
          setPaymentStatus("verifying");
          setSubmitting(true);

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
              setPaymentError(
                verifyRes.data.message ||
                  t("Payment verification failed. If money was debited, please contact the Trust office with your payment ID: :id", {
                    id: response.razorpay_payment_id,
                  })
              );
            } else {
              setVerifiedReceipt(verifyRes.data);
              setPaymentError(null);
            }
          } catch {
            setPaymentError(
              t("Network error while verifying payment. Please keep Payment ID :id and check your email shortly.", {
                id: response.razorpay_payment_id,
              })
            );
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
        setPaymentError(
          err.description ||
            t("Payment failed at the bank/UPI gateway. No receipt was issued. Please try again.")
        );
        setSubmitting(false);
        setPaymentStatus("idle");
      });

      checkoutOpened = true;
      setPaymentStatus("checkout_open");
      rzp.open();
    } catch {
      setPaymentError(
        t("Could not connect to the payment service. Please try again or use Direct UPI transfer.")
      );
    } finally {
      if (!checkoutOpened) {
        setSubmitting(false);
        setPaymentStatus("idle");
      }
    }
  };

  const handleConfirmPledge = () => {
    setPaymentError(null);
    setSubmitting(true);
    router.post(
      "/donate/pledge",
      {
        amount: effectiveAmount,
        frequency,
        cause,
        donor_name: donorName,
        donor_email: donorEmail,
        donor_phone: donorPhone,
        donor_city: donorCity,
        donor_pan: donorPan,
        transaction_ref: transactionRef,
        show_in_donor_list: showInDonorList,
        hide_amount_publicly: hideAmountPublicly,
      },
      {
        preserveScroll: true,
        onFinish: () => setSubmitting(false),
      }
    );
  };

  const isOnlineTab = razorpayEnabled && paymentTab === "online";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Seva Amount, Cause & Donor Info for Section 354(4) Receipt */}
      <div className="lg:col-span-7 flex flex-col rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-6">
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
            {(["One-Time", "Monthly"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFrequency(mode)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  frequency === mode
                    ? "bg-primary text-white shadow-xs"
                    : "text-maroon hover:text-primary"
                }`}
              >
                {t(mode)}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Method Switcher */}
        {razorpayEnabled && (
          <div
            role="tablist"
            aria-label={t("Payment method")}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-surface/80 p-1.5 border border-border"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isOnlineTab}
              onClick={() => {
                setPaymentTab("online");
                setPaymentError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                isOnlineTab
                  ? "bg-white text-maroon shadow-sm border border-primary/25"
                  : "text-muted hover:text-maroon"
              }`}
            >
              <CreditCard className="h-4 w-4 text-primary" />
              {t("Instant Online (Razorpay / UPI)")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isOnlineTab}
              onClick={() => {
                setPaymentTab("manual");
                setPaymentError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                !isOnlineTab
                  ? "bg-white text-maroon shadow-sm border border-primary/25"
                  : "text-muted hover:text-maroon"
              }`}
            >
              <Landmark className="h-4 w-4 text-primary" />
              {t("Direct UPI / Bank Transfer")}
            </button>
          </div>
        )}

        {/* Preset Amounts */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-3">
            {t("Select Amount (INR)")}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PRESET_AMOUNTS.map((preset) => {
              const isSelected = customAmount === "" && amount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(preset);
                    setCustomAmount("");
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
                type="number"
                min={101}
                placeholder={t("Custom")}
                aria-label={t("Custom contribution amount in INR")}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full rounded-xl border border-border bg-white pl-8 pr-3 py-3 text-sm font-semibold text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>

        {/* Cause Selection */}
        <div>
          <label
            htmlFor="seva-cause"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2"
          >
            {t("Dedicate Contribution Toward")}
          </label>
          <select
            id="seva-cause"
            value={cause}
            onChange={(e) => setCause(e.target.value)}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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
        </div>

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
                      }
                    }}
                    className={`mt-2.5 w-full rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      cause === camp.title
                        ? "bg-primary text-white"
                        : "bg-surface text-maroon hover:bg-surface-strong"
                    }`}
                  >
                    {cause === camp.title ? t("Selected Campaign") : t("Select This Cause")}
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
            <input
              type="text"
              placeholder={isOnlineTab ? t("Donor Full Name *") : t("Donor Full Name")}
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="email"
              placeholder={
                isOnlineTab
                  ? t("Email Address (for PDF receipt) *")
                  : t("Email Address (for PDF receipt)")
              }
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder={
                isOnlineTab ? t("Phone / WhatsApp *") : t("Phone / WhatsApp")
              }
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder={t("City (e.g. Bareilly)")}
              value={donorCity}
              onChange={(e) => setDonorCity(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder={t("PAN Number (optional for 354(4))")}
              value={donorPan}
              onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
              className={`rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm uppercase focus:border-primary focus:outline-none ${
                isOnlineTab ? "sm:col-span-2" : ""
              }`}
            />
            {!isOnlineTab && (
              <input
                type="text"
                placeholder={t("UPI / NEFT Transaction Ref (if paid)")}
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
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
            {t("Estimated Impact")} • {t(frequency)} ₹{effectiveAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-maroon font-medium">
            {t(getImpactNote(effectiveAmount))}
          </p>
        </div>

        {/* Payment CTA */}
        <div className="space-y-4">
          {paymentError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{paymentError}</span>
            </div>
          )}

          {isOnlineTab ? (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={handleRazorpayPay}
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
              type="button"
              disabled={submitting}
              onClick={handleConfirmPledge}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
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
                    ₹{verifiedReceipt.amount.toLocaleString("en-IN")} ({t(verifiedReceipt.frequency)})
                  </dd>
                </div>
                <div>
                  <dt className="text-emerald-700">{t("Payment ID")}</dt>
                  <dd className="font-mono text-foreground">{verifiedReceipt.payment_id}</dd>
                </div>
                <div>
                  <dt className="text-emerald-700">{t("Payment Mode")}</dt>
                  <dd className="uppercase font-semibold text-foreground">
                    {verifiedReceipt.payment_mode.replace("_", " ")}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center gap-3">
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
              <strong>{t("Sankalp Noted (#:id):", { id: pledgeResult.id })}</strong> ₹
              {pledgeResult.amount.toLocaleString("en-IN")} ({t(pledgeResult.frequency)}) —{" "}
              <em>{pledgeResult.cause}</em>.{" "}
              {t("Confirmation email has been dispatched. Once verified by our office, your official Section 354(4) PDF receipt will be emailed to you.")}
            </div>
          )}
        </div>
      </div>

      {/* Right: Direct UPI QR, Bank Transfer, Tax Exemption & Cash Receipt Info */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="rounded-3xl border border-border bg-surface/80 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-bold text-maroon">
            {t("Direct UPI & Bank Transfer")}
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            {t("Scan the QR code with any UPI app or transfer via NEFT/IMPS. Enter your transaction reference on the left for faster receipt issuance.")}
          </p>

          {/* Dynamic UPI QR Code */}
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-white p-4 border border-border">
            <img
              src={upiQrUrl}
              alt={t("Scan to pay ₹:amount via UPI", {
                amount: effectiveAmount.toLocaleString("en-IN"),
              })}
              className="h-28 w-28 shrink-0 rounded-xl border border-border/80 p-1 bg-white"
            />
            <div className="space-y-2 text-center sm:text-left">
              <div className="text-xs font-bold uppercase tracking-wider text-primary">
                {t("Scan & Pay via UPI")}
              </div>
              <p className="text-xs text-muted leading-relaxed">
                {t("Pre-filled for ₹:amount. Works with GPay, PhonePe, Paytm & BHIM.", {
                  amount: effectiveAmount.toLocaleString("en-IN"),
                })}
              </p>
              <a
                href={upiDeepLink}
                className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                <Smartphone className="h-3.5 w-3.5" />
                {t("Open UPI App")}
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>
          </div>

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
                <dd className="font-semibold text-right text-foreground">{accountName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("Bank")}</dt>
                <dd className="font-medium text-foreground">{bankName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("Account No.")}</dt>
                <dd className="font-mono font-medium text-foreground">{accountNumber}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">{t("IFSC Code")}</dt>
                <dd className="font-mono font-medium text-foreground">{ifscCode}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl bg-maroon text-amber-50 p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-lg font-bold text-white">
                {t("Tax-Deduction Eligibility u/s 354(4)")}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                {TRUST_INFO.name} {t("holds provisional approval u/s")} <strong>354(4)</strong> (URN:{" "}
                <span className="font-mono text-amber-200">
                  {TRUST_INFO.legal.registrations[1].urn}
                </span>
                ) {t("valid from")} <strong>{TRUST_INFO.legal.validityPeriod}</strong>.{" "}
                {t("Both online and cash donations receive official serialized receipts.")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between rounded-3xl border border-border bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-start gap-3">
            <FileCheck2 className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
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
            <Link href="/donors" className="font-semibold text-primary hover:underline">
              {t("View Public List of Donors →")}
            </Link>
            <Link href="/transparency" className="font-semibold text-maroon hover:underline">
              {t("Compliance & 354(4) →")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
