export const TRUST_INFO = {
  name: "Shri Rameshwar Hanuman Dham Mandir Trust",
  shortName: "Hanuman Dham Trust",
  hindiName: "श्री रामेश्वर हनुमान धाम मंदिर ट्रस्ट",
  invocation: "॥ श्री राम जय राम जय जय राम ॥",
  tagline: "Public Religious & Charitable Trust • Madhinath, Bareilly",
  description:
    "A registered Public Religious and Charitable Trust in Madhinath, Bareilly dedicated to daily Mandir Nityaseva, community Annadan, Gau Seva, Vedic education, and compassionate public welfare.",
  siteUrl: "https://hanumandhamtrust.org",
  address: {
    street: "181, Madhinath",
    locality: "Bareilly",
    city: "Bareilly",
    state: "Uttar Pradesh",
    postalCode: "243001",
    country: "India",
    countryCode: "IN",
    full: "181, Madhinath, Bareilly, Uttar Pradesh, India - 243001",
    mapsQueryUrl:
      "https://www.google.com/maps/search/?api=1&query=181+Madhinath+Bareilly+Uttar+Pradesh+243001+India",
  },
  contact: {
    phone: "+91 98XXX XXXXX",
    email: "seva@hanumandhamtrust.org",
    officeHours: "Daily: 7:00 AM – 12:30 PM & 4:30 PM – 8:30 PM",
  },
  darshanTimings: [
    { label: "Mangala Aarti & Abhishek", time: "5:30 AM – 6:30 AM" },
    { label: "Morning Darshan", time: "6:30 AM – 12:00 PM" },
    { label: "Afternoon Vishram", time: "12:00 PM – 4:00 PM" },
    { label: "Evening Darshan & Sundarkand", time: "4:00 PM – 7:30 PM" },
    { label: "Sandhya Maha Aarti & Prasad", time: "7:30 PM – 8:45 PM" },
  ],
  legal: {
    natureOfActivities: "Public Religious and Charitable",
    pan: "ABOTS1600B",
    showPanPublicly: false,
    applicationNumber: "298280140141126",
    validityPeriod: "TY 2026-27 to TY 2028-29",
    registrations: [
      {
        title: "Provisional Registration u/s 332(8)",
        form: "Form No. 106 (Rule 181)",
        urn: "ABOTS1600BE20261",
        din: "ABOTS1600BE2026101",
        date: "21-11-2026",
        validity: "TY 2026-27 to TY 2028-29",
        purpose:
          "Recognizes the Trust as a registered Public Religious and Charitable non-profit organization.",
      },
      {
        title: "Provisional Approval u/s 354(4)",
        form: "Form No. 106 (Rule 181)",
        urn: "ABOTS1600BF20261",
        din: "ABOTS1600BF2026102",
        date: "21-11-2026",
        validity: "TY 2026-27 to TY 2028-29",
        purpose:
          "Enables eligible donors to claim applicable income-tax deductions on charitable contributions.",
      },
    ],
    commitments: [
      "All Trust income is applied exclusively toward public religious and charitable objects without private benefit.",
      "Charitable welfare serves the community without discrimination, including support for Scheduled Castes, Scheduled Tribes, backward classes, women, and children.",
      "Dedicated books of accounts are maintained and audited in compliance with statutory guidelines.",
      "Any incidental activity remains strictly aligned with the Trust's public charitable objectives.",
    ],
  },
  donationDetails: {
    upiId: "hanumandhamtrust@upi",
    accountName: "Shri Rameshwar Hanuman Dham Mandir Trust",
    bankName: "Update Trust Bank Name",
    accountNumber: "XXXX XXXX XXXX",
    ifscCode: "XXXX0000000",
    paymentGatewayUrl: "",
  },
  impactMetrics: [
    {
      value: 1500,
      suffix: "+",
      label: "Weekly Prasad & Annadan Meals",
      detail: "Nourishing devotees and underserved families in Bareilly",
    },
    {
      value: 365,
      suffix: "",
      label: "Days of Nitya Pooja & Aarti",
      detail: "Uninterrupted morning and evening temple worship",
    },
    {
      value: 100,
      suffix: "%",
      label: "Public Welfare Application",
      detail: "Funds strictly directed to religious & charitable objects",
    },
    {
      value: 250,
      suffix: "+",
      label: "Active Seva Volunteers",
      detail: "Community members serving across festivals and welfare drives",
    },
  ],
  trustees: [
    {
      name: "Trustees & Managing Committee",
      role: "Board of Trustees (Placeholder)",
      bio: "Dedicated custodians overseeing daily temple rituals, charitable welfare outreach, and statutory governance in Madhinath, Bareilly.",
    },
    {
      name: "Seva & Annadan Coordinator",
      role: "Charitable Operations (Placeholder)",
      bio: "Coordinates weekly Bhandara, festival prasad distribution, and community relief initiatives for families in need.",
    },
    {
      name: "Accounts & Compliance Officer",
      role: "Financial Transparency (Placeholder)",
      bio: "Maintains transparent books of accounts and statutory compliance under sections 332(8) and 354(4).",
    },
  ],
} as const;
