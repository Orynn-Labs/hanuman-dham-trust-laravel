import { Link } from "@inertiajs/react";
import { Heart, Users } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

interface CampaignProgressBarProps {
  goalAmount: number;
  raisedAmount?: number | null;
  donorCount?: number | null;
  donateHref?: string;
}

export function CampaignProgressBar({
  goalAmount,
  raisedAmount = 0,
  donorCount = 0,
  donateHref,
}: CampaignProgressBarProps) {
  const { t } = useTranslation();

  if (!goalAmount || goalAmount <= 0) {
    return null;
  }

  const safeRaised = Math.max(0, raisedAmount ?? 0);
  const safeDonors = Math.max(0, donorCount ?? 0);
  const percentage = Math.min(100, Math.round((safeRaised / goalAmount) * 100));

  return (
    <div className="rounded-xl border border-border bg-surface/60 p-4 space-y-2.5">
      <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
        <div>
          <span className="font-bold text-maroon">
            ₹{safeRaised.toLocaleString("en-IN")}
          </span>{" "}
          <span className="text-muted">
            {t("raised of")} ₹{goalAmount.toLocaleString("en-IN")}
          </span>
        </div>
        <span className="font-bold text-primary">{percentage}%</span>
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-border/70"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("Campaign fundraising progress")}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-muted">
        <span className="inline-flex items-center gap-1 font-medium">
          <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {safeDonors} {safeDonors === 1 ? t("donor") : t("donors")}
        </span>

        {donateHref && (
          <Link
            href={donateHref}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            {t("Contribute")}
          </Link>
        )}
      </div>
    </div>
  );
}
