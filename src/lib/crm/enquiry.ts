import type { SupabaseClient } from "@supabase/supabase-js";
import { businessSlugForInterest, isCourtInterest, type Interest } from "./constants";
import { normalizeCrmPhone } from "./phone";
import type { EnquiryInput } from "@/lib/validation/enquiry";

type PersistResult = {
  customerId: string;
  leadId: string;
  createdCustomer: boolean;
};

async function unitIdBySlug(supabase: SupabaseClient, slug: string) {
  const { data, error } = await supabase.from("business_units").select("id").eq("slug", slug).maybeSingle();
  if (error || !data) throw new Error("Business units are not seeded.");
  return data.id as string;
}

export async function findOrCreateCustomer(
  supabase: SupabaseClient,
  input: { name: string; phone: string; email?: string; source: string; marketingOptIn?: boolean },
) {
  const phone = normalizeCrmPhone(input.phone);
  if (!phone) throw new Error("Invalid phone number.");

  const { data: existing } = await supabase
    .from("customers")
    .select("id, full_name, email, marketing_opt_in")
    .eq("normalized_phone", phone.e164)
    .maybeSingle();

  if (existing) {
    const patch: Record<string, unknown> = {};
    if (input.email && !existing.email) patch.email = input.email;
    if (input.marketingOptIn && !existing.marketing_opt_in) {
      patch.marketing_opt_in = true;
      patch.marketing_opt_in_at = new Date().toISOString();
      patch.marketing_opt_in_source = input.source;
    }
    if (Object.keys(patch).length) {
      await supabase.from("customers").update(patch).eq("id", existing.id);
    }
    return { id: existing.id as string, created: false, phone };
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      full_name: input.name.trim(),
      phone: phone.display,
      normalized_phone: phone.e164,
      email: input.email || null,
      source: input.source,
      marketing_opt_in: Boolean(input.marketingOptIn),
      marketing_opt_in_at: input.marketingOptIn ? new Date().toISOString() : null,
      marketing_opt_in_source: input.marketingOptIn ? input.source : null,
    })
    .select("id")
    .single();

  if (error || !data) throw new Error(error?.message || "Could not save customer.");
  return { id: data.id as string, created: true, phone };
}

export async function persistWebsiteEnquiry(
  supabase: SupabaseClient,
  input: EnquiryInput,
): Promise<PersistResult> {
  const customer = await findOrCreateCustomer(supabase, {
    name: input.name,
    phone: input.phone,
    source: "website",
    marketingOptIn: input.marketingOptIn,
  });

  const slug = businessSlugForInterest(input.interest as Interest);
  const businessUnitId = await unitIdBySlug(supabase, slug);

  const descriptionParts = [];
  if (input.message) descriptionParts.push(input.message);
  if (input.date) descriptionParts.push(`Preferred date: ${input.date}`);
  if (input.time) descriptionParts.push(`Preferred time: ${input.time}`);
  if (input.batch) descriptionParts.push(`Preferred batch: ${input.batch}`);

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .insert({
      customer_id: customer.id,
      business_unit_id: businessUnitId,
      interest: input.interest,
      source: "website",
      status: "new",
      priority: "normal",
      description: descriptionParts.join("\n"),
    })
    .select("id")
    .single();

  if (leadError || !lead) throw new Error(leadError?.message || "Could not save enquiry.");

  await supabase.from("lead_activities").insert({
    lead_id: lead.id,
    activity_type: "created",
    description: "Website enquiry received.",
    metadata: { interest: input.interest, source: "website" },
  });

  if (isCourtInterest(input.interest)) {
    await supabase.from("court_enquiries").insert({
      lead_id: lead.id,
      sport: input.interest,
      preferred_date: input.date || null,
      preferred_time: input.time || null,
      booking_status: "new",
    });
  }

  if (input.interest === "membership") {
    await supabase.from("memberships").insert({
      customer_id: customer.id,
      business_unit_id: businessUnitId,
      membership_name: "",
      status: "pending",
      payment_status: "unpaid",
      notes: input.message || "Website membership enquiry.",
    });
  }

  if (input.interest === "academy") {
    await supabase.from("academy_students").insert({
      customer_id: customer.id,
      student_name: input.name.trim(),
      guardian_name: input.name.trim(),
      guardian_phone: customer.phone.display,
      preferred_batch: input.batch || null,
      admission_status: "new_enquiry",
      notes: input.message || "Website coaching enquiry.",
    });
  }

  return { customerId: customer.id, leadId: lead.id as string, createdCustomer: customer.created };
}
