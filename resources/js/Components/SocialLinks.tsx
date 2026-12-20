import { usePage } from "@inertiajs/react";
import { MessageCircle, Share2 } from "lucide-react";
import type { SharedPageProps } from "@/types/trust";

interface SocialLinksProps {
  variant?: "dark" | "light";
}

function FacebookIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
    </svg>
  );
}

export function SocialLinks({ variant = "light" }: SocialLinksProps) {
  const { props } = usePage<SharedPageProps>();
  const links = props.siteSettings?.social_links ?? {};

  const items = [
    { key: "facebook", label: "Facebook", url: links.facebook, render: () => <FacebookIcon /> },
    { key: "instagram", label: "Instagram", url: links.instagram, render: () => <InstagramIcon /> },
    { key: "youtube", label: "YouTube", url: links.youtube, render: () => <YoutubeIcon /> },
    { key: "whatsapp", label: "WhatsApp", url: links.whatsapp, render: () => <MessageCircle className="h-4 w-4" aria-hidden="true" /> },
    { key: "x", label: "X / Social", url: links.x, render: () => <Share2 className="h-4 w-4" aria-hidden="true" /> },
  ].filter((item) => Boolean(item.url && item.url.trim() !== ""));

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {items.map(({ key, label, url, render }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit Hanuman Dham Trust on ${label}`}
          title={label}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            variant === "dark"
              ? "border-amber-700/50 bg-amber-950/60 text-amber-200 hover:bg-amber-500 hover:text-stone-950 hover:border-amber-400"
              : "border-border bg-surface text-maroon hover:bg-primary hover:text-white hover:border-primary"
          }`}
        >
          {render()}
        </a>
      ))}
    </div>
  );
}
