import type {
  AdmissionStatus,
  BookingStatus,
  Interest,
  LeadPriority,
  LeadSource,
  LeadStatus,
  MembershipStatus,
  PaymentStatus,
} from "./constants";

export type BusinessUnit = {
  id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
};

export type Customer = {
  id: string;
  full_name: string;
  phone: string;
  normalized_phone: string;
  email: string | null;
  source: LeadSource;
  marketing_opt_in: boolean;
  marketing_opt_in_at: string | null;
  marketing_opt_in_source: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id: string;
  customer_id: string;
  business_unit_id: string;
  interest: Interest;
  source: LeadSource;
  status: LeadStatus;
  priority: LeadPriority;
  description: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  converted_at: string | null;
};

export type LeadRow = Lead & {
  customer: Pick<Customer, "id" | "full_name" | "phone" | "email" | "normalized_phone">;
  business_unit: Pick<BusinessUnit, "id" | "name" | "slug">;
};

export type LeadActivity = {
  id: string;
  lead_id: string;
  activity_type: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type CourtEnquiry = {
  id: string;
  lead_id: string;
  sport: string;
  preferred_date: string | null;
  preferred_time: string | null;
  booking_status: BookingStatus;
  owner_notes: string;
  created_at: string;
};

export type Membership = {
  id: string;
  customer_id: string;
  business_unit_id: string;
  membership_name: string;
  status: MembershipStatus;
  start_date: string | null;
  expiry_date: string | null;
  amount: number | null;
  payment_status: PaymentStatus;
  notes: string;
  created_at: string;
  last_notification_at: string | null;
  renewed_at: string | null;
};

export type AcademyStudent = {
  id: string;
  customer_id: string;
  student_name: string;
  date_of_birth: string | null;
  age_group: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  preferred_batch: string | null;
  admission_status: AdmissionStatus;
  notes: string;
  created_at: string;
};

export type AcademyBatch = {
  id: string;
  batch_name: string;
  days: string;
  start_time: string | null;
  end_time: string | null;
  capacity: number | null;
  active: boolean;
  created_at: string;
};

export type FollowUp = {
  id: string;
  customer_id: string;
  lead_id: string | null;
  business_unit_id: string | null;
  title: string;
  description: string;
  due_at: string;
  status: "open" | "completed" | "cancelled";
  completed_at: string | null;
  created_at: string;
};

export type WhatsAppConversation = {
  id: string;
  customer_id: string;
  business_unit_id: string | null;
  wa_id: string;
  status: "open" | "closed";
  last_message_at: string | null;
  unread_count: number;
  created_at: string;
  updated_at: string;
};

export type WhatsAppMessage = {
  id: string;
  conversation_id: string;
  meta_message_id: string | null;
  direction: "in" | "out";
  message_type: string;
  body: string;
  template_name: string | null;
  status: string;
  error_details: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  read_at: string | null;
  created_at: string;
};

export type CrmSettings = {
  timezone: string;
  automations: {
    website_enquiry_ack: boolean;
    inbound_owner_notify: boolean;
    follow_up_reminders: boolean;
  };
  acknowledgements: {
    arena: string;
    academy: string;
  };
  membershipReminders: {
    days7: boolean;
    days3: boolean;
    onExpiry: boolean;
    afterExpiry: boolean;
    autoSend: boolean;
    autoSendConfirmed: boolean;
    templateName: string;
    templateLanguage: string;
  };
};

export type DashboardMetrics = {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  interestedLeads: number;
  convertedLeads: number;
  lostLeads: number;
  conversionRate: number;
  followUpsDueToday: number;
  overdueFollowUps: number;
  courtEnquiries: number;
  confirmedBookings: number;
  membershipEnquiries: number;
  activeMembers: number;
  academyAdmissions: number;
  academyStudents: number;
  moneyReceived: number;
  whatsappInbound: number;
  whatsappOutbound: number;
  leadsBySource: { source: string; count: number }[];
  leadsByUnit: { name: string; slug: string; count: number }[];
  enquiryTrend: { day: string; count: number }[];
  enquiriesBySport: { sport: string; count: number }[];
  funnel: { status: string; count: number }[];
  membershipByStatus: { status: string; count: number }[];
  academyByStatus: { status: string; count: number }[];
  moneyByDay: { day: string; amount: number }[];
  membershipExpiringSoon: number;
  membershipExpiringToday: number;
  membershipExpired: number;
  membershipRenewed: number;
};
