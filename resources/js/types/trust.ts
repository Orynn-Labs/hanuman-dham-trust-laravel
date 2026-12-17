export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
  phone: string | null;
  membership_number?: string | null;
  unread_notices_count?: number;
}

export interface SiteSettingsMap {
  about_ngo: {
    headline: string;
    intro: string;
    mission: string;
    vision: string;
    established_year?: string;
  };
  president_message: {
    name: string;
    title: string;
    headline: string;
    message: string;
    photo_path?: string;
  };
  objectives: Array<{
    title: string;
    description: string;
  }>;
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
    account_name: string;
    bank_name: string;
    account_number: string;
    ifsc_code: string;
    admin_notification_email: string;
  };
}

export interface SharedPageProps {
  auth?: {
    user: AuthUser | null;
  };
  siteSettings?: SiteSettingsMap;
  flash?: {
    success?: string | null;
    error?: string | null;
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
  slug: string;
  category: string;
  summary: string;
  body?: string | null;
  activity_date: string;
  location?: string | null;
  image_path?: string | null;
  beneficiaries_count?: number | null;
  is_featured: boolean;
}

export interface EventItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description?: string | null;
  event_date: string;
  start_time?: string | null;
  end_time?: string | null;
  venue: string;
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
  designation: string;
  role_group: string;
  bio?: string | null;
  photo_path?: string | null;
  phone?: string | null;
  email?: string | null;
  sort_order: number;
}

export interface TestimonialItem {
  id: number;
  author_name: string;
  role_or_city?: string | null;
  quote: string;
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
  body: string;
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
  transaction_ref?: string | null;
  cash_book_ref?: string | null;
  collected_by?: string | null;
  status: "pledged" | "receipt_issued" | "cancelled";
  show_in_donor_list: boolean;
  hide_amount_publicly: boolean;
  donated_at: string;
  receipt_issued_at?: string | null;
}
