import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Heart, Search, ShieldCheck } from "lucide-react";
import { AppLayout } from "@/Layouts/AppLayout";
import { BaseForm } from "@/Components/BaseForm";
import { useTranslation } from "@/i18n/useTranslation";
import type { DonorItem, SharedPageProps } from "@/types/trust";

interface DonorsIndexProps {
  donors: DonorItem[];
  causes: string[];
  filters: {
    search: string;
    cause: string;
  };
  stats: {
    total_amount: number;
    total_receipts: number;
  };
}

export default function DonorsIndex({
  donors,
  causes,
  filters,
  stats,
}: DonorsIndexProps) {
  const { props } = usePage<SharedPageProps>();
  const { t } = useTranslation();
  const copy = props.siteSettings?.pages_copy?.donors;
  const [search, setSearch] = useState(filters.search);
  const [cause, setCause] = useState(filters.cause);
  const [appliedSearch, setAppliedSearch] = useState(filters.search);

  const applyFilter = (nextSearch: string, nextCause: string) => {
    setAppliedSearch(nextSearch);
    router.get(
      "/donors",
      {
        ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
        ...(nextCause !== "All" ? { cause: nextCause } : {}),
      },
      { preserveState: true, preserveScroll: true }
    );
  };

  return (
    <AppLayout>
      <Head title={t("List of Donors")} />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              {copy?.kicker || t("Gratitude & Public Transparency")}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold text-maroon leading-tight">
              {copy?.heading || t("List of Donors & Seva Supporters")}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
              {copy?.subtitle ||
                t("With heartfelt gratitude to devotees and patrons whose verified online and cash contributions sustain daily Mandir worship and charitable seva.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="rounded-2xl border border-border bg-surface/80 px-5 py-3.5">
              <div className="text-xs font-semibold text-muted">{t("Verified Receipts")}</div>
              <div className="font-serif text-2xl font-bold text-maroon">
                {stats.total_receipts.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-surface/80 px-5 py-3.5">
              <div className="text-xs font-semibold text-muted">{t("Total Receipted Seva")}</div>
              <div className="font-serif text-2xl font-bold text-primary">
                ₹{stats.total_amount.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Cause Filter */}
        <BaseForm
          variant="plain"
          className="rounded-2xl border border-border bg-white p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
          onSubmit={(e) => {
            e.preventDefault();
            if (search === appliedSearch) return;
            applyFilter(search, cause);
          }}
          isDirty={search !== appliedSearch}
          submitLabel={t("Search")}
          submitVariant="maroon"
          submitPlacement="none"
          footerRight={
            <button
              type="submit"
              disabled={search === appliedSearch}
              title={
                search === appliedSearch
                  ? t("Make a change to enable saving")
                  : undefined
              }
              className={`rounded-xl bg-maroon px-6 py-2.5 text-sm font-semibold text-white transition-colors ${
                search === appliedSearch
                  ? "opacity-45 cursor-not-allowed"
                  : "hover:bg-primary cursor-pointer"
              }`}
            >
              {t("Search")}
            </button>
          }
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("Search by donor name, city, or receipt number...")}
              className="w-full rounded-xl border border-border bg-surface/30 pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={cause}
            onChange={(e) => {
              setCause(e.target.value);
              applyFilter(search, e.target.value);
            }}
            className="rounded-xl border border-border bg-surface/30 px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
          >
            <option value="All">{t("All Seva Causes")}</option>
            {causes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </BaseForm>

        {/* Donors Table */}
        <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-xs">
          {donors.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted">
              {t("No matching donor records found.")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-maroon border-b border-border">
                  <tr>
                    <th className="px-5 py-3.5">{t("Donor Name")}</th>
                    <th className="px-5 py-3.5">{t("City")}</th>
                    <th className="px-5 py-3.5">{t("Seva / Purpose")}</th>
                    <th className="px-5 py-3.5">{t("Mode")}</th>
                    <th className="px-5 py-3.5">{t("Date")}</th>
                    <th className="px-5 py-3.5 text-right">{t("Amount")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {donors.map((donor) => (
                    <tr key={donor.id} className="hover:bg-surface/30">
                      <td className="px-5 py-3.5 font-semibold text-maroon">
                        {donor.donor_name}
                        {donor.receipt_number && (
                          <span className="block text-[11px] font-mono text-muted">
                            {donor.receipt_number}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-muted">
                        {donor.donor_city || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-foreground/90">{donor.cause}</td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-maroon uppercase">
                          {donor.payment_mode?.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-muted">{donor.donated_at}</td>
                      <td className="px-5 py-3.5 text-right font-serif font-bold text-primary">
                        {donor.amount !== null
                          ? `₹${donor.amount.toLocaleString("en-IN")}`
                          : t("Hidden")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-surface/80 border border-border p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-maroon">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span>
              {t("All donors receive serialized Section 354(4) receipts with QR verification.")}
            </span>
          </div>
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            <Heart className="h-4 w-4" />
            {t("Contribute Now")}
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
