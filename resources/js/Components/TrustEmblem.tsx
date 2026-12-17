import { APP_ASSETS } from "@/config/assets";
import { AppImage } from "./AppImage";

interface TrustEmblemProps {
  className?: string;
}

export function TrustEmblem({ className = "w-10 h-10" }: TrustEmblemProps) {
  const { logo } = APP_ASSETS.brand;

  return (
    <div
      className={`relative overflow-hidden rounded-full border-2 border-accent-gold/80 bg-surface shadow-xs ${className}`}
    >
      <AppImage
        src={logo.src}
        alt={logo.alt}
        width={logo.width}
        height={logo.height}
        className="h-full w-full object-cover"
        priority
      />
    </div>
  );
}
