import { usePage } from "@inertiajs/react";
import { APP_ASSETS } from "@/config/assets";
import { AppImage } from "./AppImage";
import type { SharedPageProps } from "@/types/trust";

interface TrustEmblemProps {
  className?: string;
}

export function TrustEmblem({ className = "w-10 h-10" }: TrustEmblemProps) {
  const { props } = usePage<SharedPageProps>();
  const branding = props.siteSettings?.branding_media;
  const src = branding?.logo_path || APP_ASSETS.brand.logo.src;
  const alt = branding?.logo_alt || APP_ASSETS.brand.logo.alt;

  return (
    <div
      className={`relative overflow-hidden rounded-full border-2 border-accent-gold/80 bg-surface shadow-xs ${className}`}
    >
      <AppImage
        src={src}
        alt={alt}
        width={APP_ASSETS.brand.logo.width}
        height={APP_ASSETS.brand.logo.height}
        className="h-full w-full object-cover"
        priority
      />
    </div>
  );
}
