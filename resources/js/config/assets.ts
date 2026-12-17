/**
 * Global App-Level Assets Registry
 * --------------------------------
 * Update any logo, favicon, banner, or program image path here once,
 * and it will automatically propagate across the entire website.
 */

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const APP_ASSETS = {
  brand: {
    logo: {
      src: "/images/trust-logo.jpg",
      alt: "Shri Rameshwar Hanuman Dham Mandir Trust emblem",
      width: 512,
      height: 512,
    } satisfies ImageAsset,
    favicon: "/images/favicon.png",
  },
  banners: {
    hero: {
      src: "/images/hero-mandir-banner.jpg",
      alt: "Sunlit Hanuman Mandir sandstone courtyard decorated with marigold garlands and glowing diyas",
      width: 1344,
      height: 756,
    } satisfies ImageAsset,
    about: {
      src: "/images/about-dham-courtyard.jpg",
      alt: "Peaceful sandstone temple veranda with carved arches, hanging brass bells, and sacred Tulsi plant",
      width: 1280,
      height: 720,
    } satisfies ImageAsset,
    contact: {
      src: "/images/contact-dham-veranda.jpg",
      alt: "Mandir sandstone courtyard and bells welcoming visitors in Madhinath, Bareilly",
      width: 1280,
      height: 720,
    } satisfies ImageAsset,
  },
  programs: {
    nityaPooja: {
      src: "/images/program-nitya-pooja.jpg",
      alt: "Brass aarti thali with glowing diya lamps, marigold garlands, and temple bells during Nitya Pooja",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
    annadan: {
      src: "/images/program-annadan.svg",
      alt: "Traditional brass thali with sattvic prasad bowls and sacred diya representing Annadan Bhandara Seva",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
    gauSeva: {
      src: "/images/program-gau-seva.jpg",
      alt: "Indigenous Indian cows eating fresh green fodder in a sunlit gaushala courtyard",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
    shiksha: {
      src: "/images/program-shiksha.jpg",
      alt: "Stacked school notebooks, backpacks, pencils, and a brass desk lamp prepared for student Shiksha Sahayata",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
    swasthyaVastra: {
      src: "/images/program-swasthya-vastra.jpg",
      alt: "Folded warm woollen blankets and medical check-up supplies in a sunlit temple courtyard",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
    mahotsav: {
      src: "/images/program-mahotsav.jpg",
      alt: "Temple arches decorated with marigold flower garlands and glowing diyas for Hanuman Jayanti Mahotsav",
      width: 880,
      height: 660,
    } satisfies ImageAsset,
  },
} as const;
