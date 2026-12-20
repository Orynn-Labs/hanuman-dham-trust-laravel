import type { ComponentType } from "react";

interface IconActionBaseProps {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  className?: string;
  tooltipPosition?: "top" | "bottom";
  tooltipAlign?: "center" | "right";
}

interface IconActionButtonProps extends IconActionBaseProps {
  onClick: () => void;
}

interface IconActionLinkProps extends IconActionBaseProps {
  href: string;
  target?: string;
  rel?: string;
}

function ActionTooltip({
  label,
  tooltipPosition = "top",
  tooltipAlign = "center",
}: {
  label: string;
  tooltipPosition?: "top" | "bottom";
  tooltipAlign?: "center" | "right";
}) {
  const verticalClass =
    tooltipPosition === "bottom" ? "top-full mt-2" : "bottom-full mb-2";
  const alignClass =
    tooltipAlign === "right" ? "right-0" : "left-1/2 -translate-x-1/2";

  return (
    <span
      className={`pointer-events-none absolute ${verticalClass} ${alignClass} z-30 whitespace-nowrap rounded-lg bg-maroon px-2.5 py-1 text-[11px] font-medium text-amber-50 shadow-md opacity-0 transition-opacity duration-150 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100`}
    >
      {label}
    </span>
  );
}

const BASE_CLASSES =
  "group/btn relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0";

export function IconActionButton({
  icon: Icon,
  label,
  onClick,
  className = "border border-border bg-surface text-maroon hover:bg-surface-strong",
  tooltipPosition = "top",
  tooltipAlign = "center",
}: IconActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`${BASE_CLASSES} ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden={true} />
      <ActionTooltip
        label={label}
        tooltipPosition={tooltipPosition}
        tooltipAlign={tooltipAlign}
      />
    </button>
  );
}

export function IconActionLink({
  icon: Icon,
  label,
  href,
  target,
  rel,
  className = "bg-maroon text-white hover:bg-primary",
  tooltipPosition = "top",
  tooltipAlign = "center",
}: IconActionLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={rel}
      aria-label={label}
      title={label}
      className={`${BASE_CLASSES} ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden={true} />
      <ActionTooltip
        label={label}
        tooltipPosition={tooltipPosition}
        tooltipAlign={tooltipAlign}
      />
    </a>
  );
}
