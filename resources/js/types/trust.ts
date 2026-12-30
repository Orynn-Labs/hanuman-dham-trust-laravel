export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
  phone: string | null;
  membership_number?: string | null;
  unread_notices_count?: number;
  admin_badges?: {
    applications: number;
    renewals: number;
    donations: number;
    expenses?: number;
    grievances: number;
  } | null;
}

export interface ProgramItem {
  id?: number;
  slug: string;
  title: string;
  hindiTitle: string;
  category: "Religious Seva" | "Charitable Welfare";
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
  raisedAmount?: number;
  donorCount?: number;
  highlights: string[];
  iconName: "flame" | "utensils" | "heart" | "book" | "stethoscope" | "sparkles";
  image: string;
  imageAlt: string;
}

export interface PageCopyBlock {
  kicker: string;
  heading: string;
  subtitle: string;
}

export interface SiteSettingsMap {
  branding_media: {
    logo_path: string;
    logo_alt: string;
    hero_banner_path: string;
    hero_banner_alt: string;
    about_banner_path: string;
    about_banner_alt: string;
    contact_banner_path: string;
    contact_banner_alt: string;
  };
  trust_identity: {
    name: string;
    short_name: string;
    hindi_name: string;
    invocation: string;
    tagline: string;
    description: string;
    address_street: string;
    address_locality: string;
    address_state: string;
    address_postal_code: string;
    address_country: string;
    address_full: string;
    phone: string;
    email: string;
    office_hours: string;
    darshan_timings: Array<{ label: string; time: string }>;
    credibility_badges: string[];
  };
  home_page: {
    hero_headline_prefix: string;
    hero_headline_highlight: string;
    hero_primary_cta: string;
    hero_secondary_cta: string;
    hero_tertiary_cta: string;
    impact_kicker: string;
    impact_heading: string;
    impact_metrics: Array<{
      value: number;
      suffix: string;
      label: string;
      detail: string;
    }>;
    programs_kicker: string;
    programs_heading: string;
    cta_badge: string;
    cta_heading: string;
    cta_description: string;
  };
  about_ngo: {
    kicker?: string;
    kicker_hi?: string;
    headline: string;
    headline_hi?: string;
    intro: string;
    intro_hi?: string;
    banner_caption?: string;
    banner_caption_hi?: string;
    mission: string;
    mission_hi?: string;
    vision: string;
    vision_hi?: string;
    established_year?: string;
    pillars?: Array<{
      title: string;
      title_hi?: string;
      description: string;
      description_hi?: string;
    }>;
  };
  president_message: {
    name: string;
    name_hi?: string;
    title: string;
    title_hi?: string;
    headline: string;
    headline_hi?: string;
    message: string;
    message_hi?: string;
    photo_path?: string;
  };
  objectives: Array<{
    title: string;
    title_hi?: string;
    description: string;
    description_hi?: string;
  }>;
  transparency_legal: {
    nature_of_activities: string;
    pan: string;
    show_pan_publicly: boolean;
    validity_period: string;
    registrations: Array<{
      title: string;
      form: string;
      urn: string;
      din: string;
      date: string;
      validity: string;
      purpose: string;
    }>;
    commitments: string[];
    annual_reports_heading: string;
    annual_reports_body: string;
  };
  pages_copy: Record<string, PageCopyBlock>;
  social_links: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    whatsapp?: string;
    x?: string;
  };
  map_location: {
    label: string;
    landmark: string;
    embed_url: string;
    directions_url: string;
  };
  donation_settings: {
    upi_id: string;
    upi_qr_path?: string;
    account_name: string;
    bank_name: string;
    account_number: string;
    ifsc_code: string;
    admin_notification_email: string;
  };
  legal_policies?: Record<
    "terms_and_conditions" | "privacy_policy" | "refund_policy" | "disclaimer",
    LegalPolicyEntry
  >;
}

export interface LegalPolicyEntry {
  title: string;
  title_hi?: string;
  last_updated?: string;
  content: string;
  content_hi?: string;
}

export interface SharedPageProps {
  locale?: "en" | "hi";
  auth?: {
    user: AuthUser | null;
  };
  siteSettings?: SiteSettingsMap;
  programs?: ProgramItem[];
  flash?: {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
    issued_profile_id?: number | null;
    pledge?: {
      id: number;
      donation_id?: number;
      amount: number;
      frequency: string;
      cause: string;
    } | null;
  };
  [key: string]: unknown;
}

export interface ActivityItem {
  id: number;
  title: string;
  title_hi?: string | null;
  slug: string;
  category: string;
  summary: string;
  summary_hi?: string | null;
  body?: string | null;
  body_hi?: string | null;
  activity_date: string;
  location?: string | null;
  location_hi?: string | null;
  image_path?: string | null;
  beneficiaries_count?: number | null;
  is_featured: boolean;
}

export interface EventItem {
  id: number;
  title: string;
  title_hi?: string | null;
  slug: string;
  category: string;
  summary: string;
  summary_hi?: string | null;
  description?: string | null;
  description_hi?: string | null;
  event_date: string;
  start_time?: string | null;
  end_time?: string | null;
  venue: string;
  venue_hi?: string | null;
  banner_path?: string | null;
  is_featured: boolean;
  status: "upcoming" | "completed" | "cancelled";
}

export interface GalleryItem {
  id: number;
  title: string;
  caption?: string | null;
  category: string;
  image_path: string;
  taken_on?: string | null;
  is_featured: boolean;
}

export interface PressNoteItem {
  id: number;
  title: string;
  type: "news_room" | "press_note";
  source?: string | null;
  published_date?: string | null;
  summary?: string | null;
  attachment_path?: string | null;
  attachment_type?: "image" | "pdf" | null;
  external_url?: string | null;
  is_published: boolean;
}

export interface VideoItem {
  id: number;
  title: string;
  description?: string | null;
  youtube_url: string;
  youtube_id: string;
  category: string;
  published_date?: string | null;
  is_featured: boolean;
}

export interface TeamMemberItem {
  id: number;
  name: string;
  name_hi?: string | null;
  designation: string;
  designation_hi?: string | null;
  role_group: string;
  bio?: string | null;
  bio_hi?: string | null;
  photo_path?: string | null;
  phone?: string | null;
  email?: string | null;
  sort_order: number;
}

export interface TestimonialItem {
  id: number;
  author_name: string;
  author_name_hi?: string | null;
  role_or_city?: string | null;
  role_or_city_hi?: string | null;
  quote: string;
  quote_hi?: string | null;
  avatar_path?: string | null;
  rating: number;
}

export interface DonorItem {
  id: number;
  receipt_number?: string | null;
  donor_name: string;
  donor_city?: string | null;
  cause: string;
  payment_mode?: string;
  amount: number | null;
  donated_at: string;
}

export interface NoticeItem {
  id: number;
  title: string;
  title_hi?: string | null;
  body: string;
  body_hi?: string | null;
  category: string;
  audience: string;
  is_pinned: boolean;
  is_public?: boolean;
  attachment_path?: string | null;
  published_at: string;
  email_sent_at?: string | null;
  is_read?: boolean;
}

export interface MemberProfileItem {
  id: number;
  user_id: number;
  membership_number: string;
  membership_tier: string;
  designation: string;
  father_or_spouse_name?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  blood_group?: string | null;
  occupation?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  photo_path?: string | null;
  valid_from?: string | null;
  valid_until?: string | null;
  id_card_status: "pending" | "issued" | "revoked";
  id_card_issued_at?: string | null;
  status: "active" | "suspended";
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
  };
}

export interface MembershipRenewalItem {
  id: number;
  member_profile_id: number;
  user_id: number;
  requested_years: number;
  transaction_ref?: string | null;
  notes?: string | null;
  previous_valid_until?: string | null;
  extended_valid_until?: string | null;
  status: "pending" | "approved" | "rejected";
  admin_remarks?: string | null;
  reviewed_at?: string | null;
  created_at?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
  };
  member_profile?: MemberProfileItem;
}

export interface AppointmentLetterItem {
  id: number;
  user_id: number;
  letter_number: string;
  role_title: string;
  department?: string | null;
  effective_date: string;
  valid_until?: string | null;
  terms_summary: string;
  status: "active" | "revoked";
  issued_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
    member_profile?: MemberProfileItem | null;
  };
}

export interface DonationRecord {
  id: number;
  receipt_number?: string | null;
  donor_name: string;
  donor_email?: string | null;
  donor_phone?: string | null;
  donor_address?: string | null;
  donor_city?: string | null;
  donor_pan?: string | null;
  amount: number;
  frequency: string;
  cause: string;
  payment_mode: string;
  gateway?: string | null;
  gateway_order_id?: string | null;
  gateway_payment_id?: string | null;
  gateway_method?: string | null;
  gateway_status?: string | null;
  transaction_ref?: string | null;
  cash_book_ref?: string | null;
  collected_by?: string | null;
  status: "pledged" | "payment_pending" | "payment_failed" | "receipt_issued" | "cancelled";
  show_in_donor_list: boolean;
  hide_amount_publicly: boolean;
  donated_at: string;
  payment_verified_at?: string | null;
  receipt_issued_at?: string | null;
}

export type GrievanceStatus = "Pending" | "In Review" | "Resolved" | "Closed";

export interface PublicGrievanceItem {
  ticket_number: string;
  masked_complainant: string;
  city?: string | null;
  category: string;
  subject: string;
  status: GrievanceStatus;
  resolution_remarks?: string | null;
  submitted_at?: string | null;
  resolved_at?: string | null;
}

export interface CertificateItem {
  id: number;
  certificate_number: string;
  user_id?: number | null;
  recipient_name: string;
  recipient_email?: string | null;
  title: string;
  category: string;
  citation: string;
  issued_date: string;
  status: "active" | "revoked";
  revoked_at?: string | null;
  revocation_reason?: string | null;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export interface AuditLogItem {
  id: number;
  user_id?: number | null;
  action: string;
  subject_type?: string | null;
  subject_id?: number | null;
  description: string;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  ip_address?: string | null;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export interface FinanceSettings {
  opening_cash_balance: number;
  opening_bank_balance: number;
  opening_balance_date: string;
  low_balance_alert_threshold: number;
}

export interface CashFlowSummary {
  opening_cash: number;
  opening_bank: number;
  opening_total: number;
  inflow_cash: number;
  inflow_bank: number;
  inflow_total: number;
  outflow_expenses_cash: number;
  outflow_expenses_bank: number;
  outflow_expenses_total: number;
  outflow_refunds_cash: number;
  outflow_refunds_bank: number;
  outflow_refunds_total: number;
  outflow_cash: number;
  outflow_bank: number;
  outflow_total: number;
  net_period_change: number;
  remaining_cash: number;
  remaining_bank: number;
  remaining_total: number;
  pending_expenses_count: number;
  pending_expenses_amount: number;
  low_balance_threshold: number;
}

export interface CashFlowEntry {
  key: string;
  record_id: number;
  type: "inflow" | "expense" | "refund";
  date: string;
  display_date: string;
  reference: string;
  particulars: string;
  category: string;
  payment_mode: string;
  bucket: "cash" | "bank";
  credit: number;
  debit: number;
  balance_after: number;
  document_url?: string | null;
}

export interface ExpenseRecord {
  id: number;
  voucher_number: string;
  title: string;
  category: string;
  program_id?: number | null;
  vendor_name: string;
  vendor_phone?: string | null;
  amount: number;
  payment_mode: string;
  reference_number?: string | null;
  expense_date: string;
  paid_by: string;
  description?: string | null;
  bill_attachment_path?: string | null;
  status: "pending_approval" | "paid" | "cancelled";
  approved_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  program?: { id: number; title: string } | null;
  recorder?: { id: number; name: string } | null;
  approver?: { id: number; name: string } | null;
  canceller?: { id: number; name: string } | null;
}

export interface GrievanceItem extends PublicGrievanceItem {
  id: number;
  complainant_name: string;
  email: string;
  phone?: string | null;
  description: string;
  created_at?: string;
}
