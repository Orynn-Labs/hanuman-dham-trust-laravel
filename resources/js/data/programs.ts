import { APP_ASSETS } from "@/config/assets";

export type ProgramCategory = "Religious Seva" | "Charitable Welfare";

export interface ProgramItem {
  slug: string;
  title: string;
  hindiTitle: string;
  category: ProgramCategory;
  shortDescription: string;
  shortDescriptionHi?: string;
  overview: string;
  overviewHi?: string;
  schedule: string;
  scheduleHi?: string;
  beneficiaries: string;
  beneficiariesHi?: string;
  suggestedSevaInr: number;
  goalAmount?: number | null;
  raisedAmount?: number | null;
  donorCount?: number | null;
  highlights: string[];
  iconName: "flame" | "utensils" | "heart" | "book" | "stethoscope" | "sparkles";
  image: string;
  imageAlt: string;
}

export const PROGRAMS: ProgramItem[] = [
  {
    slug: "nitya-pooja-hanuman-chalisa",
    title: "Nitya Pooja & Sundarkand Path",
    hindiTitle: "नित्य पूजा एवं सुंदरकांड पाठ",
    category: "Religious Seva",
    shortDescription:
      "Daily Mangala Aarti, Hanuman Chalisa recitation, and Tuesday/Saturday collective Sundarkand Path at the Dham.",
    overview:
      "Rooted in devotion at 181 Madhinath, Bareilly, our daily Nitya Pooja sustains an uplifting spiritual sanctuary open to all devotees. Every Tuesday and Saturday features collective Hanuman Chalisa and Sundarkand recitals, devotional bhajans, and sacred prasad distribution.",
    schedule: "Daily Aarti (5:30 AM & 7:30 PM) • Special Path on Tuesdays & Saturdays",
    beneficiaries: "Open to all devotees and local families",
    suggestedSevaInr: 1100,
    highlights: [
      "Daily Abhishek, Shringar, and Maha Aarti",
      "Collective Tuesday & Saturday Sundarkand recitations",
      "Clean, peaceful temple premises open for all devotees",
    ],
    iconName: "flame",
    image: APP_ASSETS.programs.nityaPooja.src,
    imageAlt: APP_ASSETS.programs.nityaPooja.alt,
  },
  {
    slug: "annadan-bhandara-seva",
    title: "Annadan & Mangalwar Bhandara Seva",
    hindiTitle: "अन्नदान एवं मंगलवार भंडारा सेवा",
    category: "Charitable Welfare",
    shortDescription:
      "Nutritious sanctified meals and prasad served with dignity to devotees, elders, daily-wage workers, and families in need.",
    overview:
      "Guided by the principle that serving food is serving the Divine, our Annadan program organizes regular Tuesday Bhandara meals and festival community feasts. Hygienically prepared sattvic meals ensure no visitor leaves hungry.",
    schedule: "Every Tuesday & Major Sacred Festivals",
    beneficiaries: "Devotees, senior citizens, daily-wage earners, and economically weaker families",
    suggestedSevaInr: 2500,
    highlights: [
      "Freshly cooked sattvic meals served in clean, respectful settings",
      "Special community Annadan during Hanuman Jayanti and Ram Navami",
      "Opportunities for families to sponsor Bhandara in loved ones' honor",
    ],
    iconName: "utensils",
    image: APP_ASSETS.programs.annadan.src,
    imageAlt: APP_ASSETS.programs.annadan.alt,
  },
  {
    slug: "gau-seva-sanctuary-support",
    title: "Gau Seva & Fodder Support",
    hindiTitle: "गौ सेवा एवं चारा सहायता",
    category: "Charitable Welfare",
    shortDescription:
      "Providing nutritious green fodder, clean water, and veterinary care support for sheltered and stray cows in Bareilly.",
    overview:
      "Our Gau Seva initiative channels devotee contributions into daily green fodder, jaggery, winter shelter care, and emergency medical treatment for injured or abandoned cattle in the surrounding community.",
    schedule: "Ongoing Daily Care",
    beneficiaries: "Sheltered and rescued cattle across Bareilly",
    suggestedSevaInr: 1500,
    highlights: [
      "Daily dry & green fodder procurement",
      "Winter tarpaulin & warmth drives during cold waves",
      "Coordination with local veterinary caregivers",
    ],
    iconName: "heart",
    image: APP_ASSETS.programs.gauSeva.src,
    imageAlt: APP_ASSETS.programs.gauSeva.alt,
  },
  {
    slug: "vedic-sanskar-shiksha-sahayata",
    title: "Bal Sanskar & Shiksha Sahayata",
    hindiTitle: "बाल संस्कार एवं शिक्षा सहायता",
    category: "Charitable Welfare",
    shortDescription:
      "School notebooks, bags, scholarship support, and moral/cultural value classes for children from underserved households.",
    overview:
      "True charity empowers the next generation. Through Shiksha Sahayata, the Trust supports school-going children from economically vulnerable backgrounds—including women-led households and marginalized communities—with stationery kits, school fees assistance, and evening value-education sessions.",
    schedule: "Weekend Sanskar Classes & Annual Academic Kit Drives",
    beneficiaries: "Underserved students, women, and children in Madhinath & nearby wards",
    suggestedSevaInr: 2100,
    highlights: [
      "Annual distribution of notebooks, uniforms, and school bags",
      "Moral storytelling, yoga, and cultural heritage workshops",
      "Inclusive support focused on backward classes, women, and children",
    ],
    iconName: "book",
    image: APP_ASSETS.programs.shiksha.src,
    imageAlt: APP_ASSETS.programs.shiksha.alt,
  },
  {
    slug: "swasthya-shivir-vastra-daan",
    title: "Swasthya Shivir & Winter Vastra Daan",
    hindiTitle: "स्वास्थ्य शिविर एवं वस्त्र दान",
    category: "Charitable Welfare",
    shortDescription:
      "Periodic free health check-up camps, essential medicine aid, and winter blanket distribution for vulnerable citizens.",
    overview:
      "During extreme North Indian winters and seasonal health challenges, the Trust mobilizes volunteers and partner doctors to host free general health camps and distribute warm blankets and clothing across Madhinath and Bareilly.",
    schedule: "Seasonal Health Camps & Winter Drives (Nov–Feb)",
    beneficiaries: "Elderly citizens, marginalized families, and outdoor workers",
    suggestedSevaInr: 1100,
    highlights: [
      "Free blood pressure, sugar, and eye screening camps",
      "Winter blanket and warm garment distribution drives",
      "Emergency assistance coordination for needy patients",
    ],
    iconName: "stethoscope",
    image: APP_ASSETS.programs.swasthyaVastra.src,
    imageAlt: APP_ASSETS.programs.swasthyaVastra.alt,
  },
  {
    slug: "hanuman-jayanti-utsav-seva",
    title: "Hanuman Jayanti & Sacred Mahotsav",
    hindiTitle: "हनुमान जयंती एवं पावन महोत्सव",
    category: "Religious Seva",
    shortDescription:
      "Grand floral decoration, Akhand Ramcharitmanas Path, bhajan sandhya, and community prasad during major festivals.",
    overview:
      "Throughout the sacred calendar—Hanuman Jayanti, Ram Navami, Guru Purnima, and Shravan—the Dham brings the entire Madhinath community together in joyous devotion, floral mandir shringar, Akhand Path, and Maha Bhandara.",
    schedule: "Major Hindu Festivals Year-Round",
    beneficiaries: "Thousands of participating devotees across Bareilly",
    suggestedSevaInr: 5100,
    highlights: [
      "24-hour Akhand Ramcharitmanas & Hanuman Chalisa Path",
      "Traditional floral & deepmala illumination of the Mandir",
      "All-day Maha Prasad distribution for visiting devotees",
    ],
    iconName: "sparkles",
    image: APP_ASSETS.programs.mahotsav.src,
    imageAlt: APP_ASSETS.programs.mahotsav.alt,
  },
];

export function getProgramBySlug(slug: string): ProgramItem | undefined {
  return PROGRAMS.find((program) => program.slug === slug);
}
