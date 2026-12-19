import { useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import { Check, Copy, FileCheck2, Heart, ShieldCheck } from "lucide-react";
import { TRUST_INFO } from "@/data/trust";
import { PROGRAMS } from "@/data/programs";
import type { SharedPageProps } from "@/types/trust";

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

export function DonateInteractive({
  initialAmount = 1100,
  initialCause = "General Trust Fund (Seva & Welfare)",
}: DonateInteractiveProps) {
  const { props } = usePage<SharedPageProps>();
  const donationSettings = props.siteSettings?.donation_settings;
  const programList =
    props.programs && props.programs.length > 0 ? props.programs : PROGRAMS;
  const user = props.auth?.user;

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

  const upiId = donationSettings?.upi_id || TRUST_INFO.donationDetails.upiId;
  const accountName =
    donationSettings?.account_name || TRUST_INFO.donationDetails.accountName;
  const bankName =
    donationSettings?.bank_name || TRUST_INFO.donationDetails.bankName;
  const accountNumber =
    donationSettings?.account_number || TRUST_INFO.donationDetails.accountNumber;
  const ifscCode =
    donationSettings?.ifsc_code || TRUST_INFO.donationDetails.ifscCode;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Seva Amount, Cause & Donor Info for Section 354(4) Receipt */}
      <div className="lg:col-span-7 flex flex-col rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-6">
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
        <div>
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
        <div>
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
            {programList.map((program) => (
              <option key={program.slug} value={program.title}>
                {program.title}
              </option>
            ))}
          </select>
        </div>

        {/* Donor Details for Official Receipt & Email */}
        <div className="rounded-2xl border border-border bg-surface/40 p-5 space-y-4">
          <div>
            <h3 className="font-serif text-base font-bold text-maroon">
              Donor Details (for Official Receipt &amp; Email)
            </h3>
            <p className="text-xs text-muted">
              Provide your details &amp; UPI/bank reference so we can email your verified Section 354(4) Donation Receipt.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              placeholder="Donor Full Name"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="email"
              placeholder="Email Address (for PDF receipt)"
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder="Phone / WhatsApp"
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder="City (e.g. Bareilly)"
              value={donorCity}
              onChange={(e) => setDonorCity(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder="PAN Number (optional for 354(4))"
              value={donorPan}
              onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm uppercase focus:border-primary focus:outline-none"
            />
            <input
              type="text"
              placeholder="UPI / NEFT Transaction Ref (if paid)"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-5 pt-1 text-xs text-maroon">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInDonorList}
                onChange={(e) => setShowInDonorList(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              Display my name in public List of Donors
            </label>
            {showInDonorList && (
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideAmountPublicly}
                  onChange={(e) => setHideAmountPublicly(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                Hide contribution amount publicly
              </label>
            )}
          </div>
        </div>

        {/* Live Impact Box */}
        <div className="rounded-2xl bg-surface border border-border/80 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Estimated Impact • {frequency} ₹{effectiveAmount.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-sm text-maroon font-medium">
            {getImpactNote(effectiveAmount)}
          </p>
        </div>

        {/* Payment CTA */}
        <div>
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

          {pledgeResult && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-maroon"
            >
              <strong>Sankalp Noted (#{pledgeResult.id}):</strong> ₹
              {pledgeResult.amount.toLocaleString("en-IN")} ({pledgeResult.frequency}) for{" "}
              <em>{pledgeResult.cause}</em>. Confirmation email has been dispatched. Once verified by our office, your official Section 354(4) PDF receipt will be emailed to you.
            </div>
          )}
        </div>
      </div>

      {/* Right: Direct Transfer, Tax Exemption & Cash Receipt Info */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="rounded-3xl border border-border bg-surface/80 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-bold text-maroon">
            Direct UPI &amp; Bank Transfer
          </h2>
          <p className="mt-1.5 text-xs text-muted">
            Transfer via UPI or NEFT/IMPS and enter your transaction reference on the left for faster receipt issuance.
          </p>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 border border-border">
              <div>
                <dt className="text-xs text-muted">UPI ID</dt>
                <dd className="font-mono font-semibold text-maroon">{upiId}</dd>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("upi", upiId)}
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
                <dd className="font-semibold text-right text-foreground">{accountName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Bank</dt>
                <dd className="font-medium text-foreground">{bankName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Account No.</dt>
                <dd className="font-mono font-medium text-foreground">{accountNumber}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">IFSC Code</dt>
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
                Tax-Deduction Eligibility u/s 354(4)
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
                {TRUST_INFO.name} holds provisional approval u/s <strong>354(4)</strong> (URN:{" "}
                <span className="font-mono text-amber-200">
                  {TRUST_INFO.legal.registrations[1].urn}
                </span>
                ) valid from <strong>{TRUST_INFO.legal.validityPeriod}</strong>. Both online and cash donations receive official serialized receipts.
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between rounded-3xl border border-border bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-start gap-3">
            <FileCheck2 className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-lg font-bold text-maroon">
                Cash Offerings &amp; Instant Receipts
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                Visiting the Dham in person at 181, Madhinath, Bareilly? Cash and cheque offerings submitted at the Trust office receive an instant QR-verified Cash Donation Receipt and automated email copy.
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
            <Link href="/donors" className="font-semibold text-primary hover:underline">
              View Public List of Donors →
            </Link>
            <Link href="/transparency" className="font-semibold text-maroon hover:underline">
              Compliance &amp; 354(4) →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
