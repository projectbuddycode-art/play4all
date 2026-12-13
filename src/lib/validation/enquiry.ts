import { z } from "zod";
import { INTERESTS } from "@/lib/crm/constants";
import { normalizeCrmPhone } from "@/lib/crm/phone";

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80)
    .refine((v) => /[a-zA-Z\u0900-\u0DFF]/.test(v), "Please enter a valid name."),
  phone: z
    .string()
    .trim()
    .refine((v) => Boolean(normalizeCrmPhone(v)), "Enter a valid 10-digit Indian mobile number."),
  interest: z.enum(INTERESTS),
  date: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid date."),
  time: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .pipe(z.string().max(40).optional()),
  batch: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .pipe(z.string().max(80).optional()),
  message: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .pipe(z.string().max(600).optional()),
  marketingOptIn: z.boolean().optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
