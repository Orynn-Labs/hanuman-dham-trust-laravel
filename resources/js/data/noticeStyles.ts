const NOTICE_CATEGORY_BADGES: Record<string, string> = {
  Urgent: "bg-red-100 text-red-800 border border-red-200",
  Meeting: "bg-blue-100 text-blue-800 border border-blue-200",
  Event: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  General: "bg-amber-100 text-amber-900 border border-amber-200",
};

export function getNoticeCategoryBadgeClass(category: string): string {
  return (
    NOTICE_CATEGORY_BADGES[category] ??
    "bg-surface text-primary border border-border"
  );
}
