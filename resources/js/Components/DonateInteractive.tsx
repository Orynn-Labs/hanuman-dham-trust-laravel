import { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { Check, Copy, Heart, ShieldCheck } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { PROGRAMS } from "@/data/programs";

const PRESET_AMOUNTS = [501, 1100, 2500, 5100, 11000];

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

interface DonateInteractiveProps {
  initialAmount?: number;
  initialCause?: string;
}

interface PledgeFlash {
  id: number;
  amount: number;
  frequency: string;
  cause: string;
}

export function DonateInteractive({
  initialAmount = 1100,
  initialCause = "General Trust Fund (Seva & Welfare)",
}: DonateInteractiveProps) {
  const { props } = usePage<{ flash?: { pledge?: PledgeFlash } }>();
  const [amount, setAmount] = useState<number>(
    Number.isFinite(initialAmount) && initialAmount > 0 ? initialAmount : 1100
  );
  const [customAmount, setCustomAmount] = useState<string>(
    PRESET_AMOUNTS.includes(initialAmount) ? "" : String(initialAmount)
  );
  const [frequency, setFrequency] = useState<"One-Time" | "Monthly">("One-Time");
  const [cause, setCause] = useState<string>(initialCause);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveAmount =
    customAmount.trim() !== "" && Number(customAmount) > 0
      ? Number(customAmount)
      : amount;

  const pledgeResult = props.flash?.pledge;

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const handleConfirmPledge = () => {
    setSubmitting(true);
    router.post(
      "/donate/pledge",
      {
        amount: Math.round(effectiveAmount),
        frequency,
        cause,
      },
      {
        preserveScroll: true,
        onFinish: () => setSubmitting(false),
      }
    );
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Seva Amount & Cause Selector */}
      <div className="lg:col-span-7 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
          <div>
            <h2 className="font-serif text-2xl font-bold text-maroon">
              Choose Your Seva Contribution
            </h2>
            <p className="text-sm text-muted mt-1">
              Select a preset offering or enter any custom INR amount.
            </p>
          </div>

          <div
            role="group"
            aria-label="Contribution frequency"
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
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Preset Amounts */}
        <div className="mt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-maroon mb-3">
            Select Amount (INR)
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
                placeholder="Custom"
                aria-label="Custom contribution amount in INR"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full rounded-xl border border-border bg-white pl-8 pr-3 py-3 text-sm font-semibold text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>

        {/* Cause Selection */}
        <div className="mt-6">
          <label
            htmlFor="seva-cause"
            className="block text-xs font-bold uppercase tracking-wider text-maroon mb-2"
          >
            Dedicate Contribution Toward
          </label>
          <select
            id="seva-cause"
            value={cause}
            onChange={(e) => setCause(e.target.value)}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="General Trust Fund (Seva & Welfare)">
              General Trust Fund (Seva &amp; Welfare)
            </option>
            {PROGRAMS.map((program) => (
              <option key={program.slug} value={program.title}>
                {program.title}
              </option>
            ))}
          </select>
        </div>

        {/* Live Impact Box */}
        <div className="mt-6 rounded-2xl bg-surface border border-border/80 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Estimated Impact • {frequency} ₹
            {effectiveAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-maroon font-medium">
            {getImpactNote(effectiveAmount)}
          </p>
        </div>

        {/* Payment CTA */}
        <div className="mt-6">
          {TRUST_INFO.donationDetails.paymentGatewayUrl ? (
            <a
              href={TRUST_INFO.donationDetails.paymentGatewayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              Proceed to Donate ₹{effectiveAmount.toLocaleString("en-IN")}
            </a>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmPledge}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {submitting
                ? "Recording Sankalp..."
                : `Confirm Seva Sankalp (₹${effectiveAmount.toLocaleString("en-IN")})`}
            </button>
          )}

          {pledgeResult && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-maroon"
            >
              <strong>Sankalp Noted (#{pledgeResult.id}):</strong> ₹
              {pledgeResult.amount.toLocaleString("en-IN")} (
              {pledgeResult.frequency}) for <em>{pledgeResult.cause}</em>.
              Please complete the transfer using the UPI / Bank Transfer details
              on the right and share your transaction ID with{" "}
              <strong>{TRUST_INFO.contact.email}</strong> for your Section
              354(4) receipt.
            </div>
          )}
        </div>
      </div>

      {/* Right: Direct Transfer & Tax Exemption Info */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-border bg-surface/80 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-bold text-maroon">
            Direct UPI &amp; Bank Transfer
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Configure your live UPI ID, QR code, and bank account in{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-maroon">
              resources/js/data/trust.ts
            </code>
            .
          </p>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 border border-border">
              <div>
                <dt className="text-xs text-muted">UPI ID</dt>
                <dd className="font-mono font-semibold text-maroon">
                  {TRUST_INFO.donationDetails.upiId}
                </dd>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy("upi", TRUST_INFO.donationDetails.upiId)
                }
                aria-label="Copy UPI ID"
                className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-surface-strong cursor-pointer"
              >
                {copiedField === "upi" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-white p-4 border border-border space-y-2">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Account Name</dt>
                <dd className="font-semibold text-right text-foreground">
                  {TRUST_INFO.donationDetails.accountName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Bank</dt>
                <dd className="font-medium text-foreground">
                  {TRUST_INFO.donationDetails.bankName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Account No.</dt>
                <dd className="font-mono font-medium text-foreground">
                  {TRUST_INFO.donationDetails.accountNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">IFSC Code</dt>
                <dd className="font-mono font-medium text-foreground">
                  {TRUST_INFO.donationDetails.ifscCode}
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
                Tax-Deduction Eligibility u/s 354(4)
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                {TRUST_INFO.name} holds provisional approval u/s{" "}
                <strong>354(4)</strong> (URN:{" "}
                <span className="font-mono text-amber-200">
                  {TRUST_INFO.legal.registrations[1].urn}
                </span>
                ) valid from <strong>{TRUST_INFO.legal.validityPeriod}</strong>.
                Donors may share their PAN and transaction reference to receive
                an official donation receipt.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
