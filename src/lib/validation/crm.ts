import { z } from "zod";
import {
  ADMISSION_STATUSES,
  BOOKING_STATUSES,
  INTERESTS,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  MEMBERSHIP_STATUSES,
  PAYMENT_STATUSES,
} from "@/lib/crm/constants";
import { normalizeCrmPhone } from "@/lib/crm/phone";

const phone = z.string().refine((v) => Boolean(normalizeCrmPhone(v)), "Enter a valid Indian mobile number.");

export const leadCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone,
  email: z.string().trim().email().optional().or(z.literal("")),
  businessUnitId: z.string().uuid(),
  interest: z.enum(INTERESTS),
  source: z.enum(LEAD_SOURCES),
  status: z.enum(LEAD_STATUSES).default("new"),
  priority: z.enum(LEAD_PRIORITIES).default("normal"),
  description: z.string().trim().max(2000).optional().default(""),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
});

export const leadUpdateSchema = z.object({
  id: z.string().uuid(),
  interest: z.enum(INTERESTS).optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  description: z.string().max(2000).optional(),
  businessUnitId: z.string().uuid().optional(),
});

export const customerUpdateSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: phone.optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  notes: z.string().max(4000).optional(),
  marketingOptIn: z.boolean().optional(),
});

export const followUpSchema = z.object({
  customerId: z.string().uuid(),
  leadId: z.string().uuid().optional().or(z.literal("")),
  businessUnitId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional().default(""),
  dueAt: z.string().min(1),
});

export const bookingUpdateSchema = z.object({
  id: z.string().uuid(),
  bookingStatus: z.enum(BOOKING_STATUSES),
  ownerNotes: z.string().max(2000).optional(),
});

export const membershipSchema = z.object({
  id: z.string().uuid().optional(),
  customerId: z.string().uuid(),
  businessUnitId: z.string().uuid(),
  membershipName: z.string().trim().max(80).optional().default(""),
  status: z.enum(MEMBERSHIP_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  amount: z.string().optional(),
  startDate: z.string().optional(),
  expiryDate: z.string().optional(),
  notes: z.string().max(2000).optional().default(""),
});

export const academyStudentSchema = z.object({
  id: z.string().uuid().optional(),
  customerId: z.string().uuid(),
  studentName: z.string().trim().min(2).max(80),
  guardianName: z.string().trim().max(80).optional(),
  guardianPhone: z.string().optional(),
  ageGroup: z.string().max(40).optional(),
  preferredBatch: z.string().max(80).optional(),
  admissionStatus: z.enum(ADMISSION_STATUSES),
  notes: z.string().max(2000).optional().default(""),
});

export const academyBatchSchema = z.object({
  id: z.string().uuid().optional(),
  batchName: z.string().trim().min(2).max(80),
  days: z.string().max(80).optional().default(""),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  capacity: z.string().optional(),
  active: z.boolean().optional().default(true),
});

export const settingsSchema = z.object({
  websiteEnquiryAck: z.boolean(),
  inboundOwnerNotify: z.boolean(),
  followUpReminders: z.boolean(),
  arenaAck: z.string().trim().min(1).max(500),
  academyAck: z.string().trim().min(1).max(500),
});

export const reminderRulesSchema = z.object({
  days7: z.boolean(),
  days3: z.boolean(),
  onExpiry: z.boolean(),
  afterExpiry: z.boolean(),
  autoSend: z.boolean(),
  autoSendConfirmed: z.boolean(),
  templateName: z.string().trim().max(512).optional().default(""),
  templateLanguage: z.string().trim().min(2).max(12).optional().default("en"),
});

export const membershipNotifySchema = z.object({
  membershipId: z.string().uuid(),
  body: z.string().trim().min(1).max(4096),
  confirmed: z.literal(true),
  templateName: z.string().trim().max(512).optional().default(""),
  templateLanguage: z.string().trim().min(2).max(12).optional().default("en"),
});

export const membershipCopySchema = z.object({
  membershipId: z.string().uuid(),
  body: z.string().trim().min(1).max(4096),
});

export const membershipBulkNotifySchema = z.object({
  membershipIds: z.array(z.string().uuid()).min(1).max(50),
  confirmed: z.literal(true),
  templateName: z.string().trim().max(512).optional().default(""),
  templateLanguage: z.string().trim().min(2).max(12).optional().default("en"),
});

export const outboundTextSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().trim().min(1).max(4096),
});

export const outboundTemplateSchema = z.object({
  conversationId: z.string().uuid(),
  templateName: z
    .string()
    .trim()
    .min(1)
    .max(512)
    .regex(/^[a-z0-9_]+$/, "Template name must be lowercase letters, numbers and underscores."),
  language: z.string().trim().min(2).max(12).default("en"),
  variables: z.array(z.string().max(200)).max(10).optional().default([]),
});
