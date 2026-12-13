import type { SupabaseClient } from "@supabase/supabase-js";
import type { CrmSettings } from "./types";
import { DEFAULT_REMINDER_RULES } from "./membership-reminders";

export type { CrmSettings };

export const DEFAULT_SETTINGS: CrmSettings = {
  timezone: "Asia/Kolkata",
  automations: {
    website_enquiry_ack: false,
    inbound_owner_notify: true,
    follow_up_reminders: true,
  },
  acknowledgements: {
    arena: "Thanks for contacting Play4All. We've received your enquiry. Our team will get back to you shortly.",
    academy:
      "Thanks for contacting Citi Smashers Academy. We've received your coaching enquiry. Our team will get back to you shortly.",
  },
  membershipReminders: { ...DEFAULT_REMINDER_RULES },
};

export async function loadSettings(supabase: SupabaseClient): Promise<CrmSettings> {
  const { data } = await supabase.from("crm_settings").select("key, value");
  const map = new Map((data ?? []).map((row) => [row.key as string, row.value]));
  return {
    timezone: typeof map.get("timezone") === "string" ? (map.get("timezone") as string) : DEFAULT_SETTINGS.timezone,
    automations: {
      ...DEFAULT_SETTINGS.automations,
      ...((map.get("automations") as CrmSettings["automations"] | undefined) ?? {}),
    },
    acknowledgements: {
      ...DEFAULT_SETTINGS.acknowledgements,
      ...((map.get("acknowledgements") as CrmSettings["acknowledgements"] | undefined) ?? {}),
    },
    membershipReminders: {
      ...DEFAULT_SETTINGS.membershipReminders,
      ...((map.get("membership_reminders") as CrmSettings["membershipReminders"] | undefined) ?? {}),
    },
  };
}

export async function saveSettings(supabase: SupabaseClient, next: CrmSettings) {
  const rows = [
    { key: "timezone", value: next.timezone },
    { key: "automations", value: next.automations },
    { key: "acknowledgements", value: next.acknowledgements },
    { key: "membership_reminders", value: next.membershipReminders },
  ];
  const { error } = await supabase.from("crm_settings").upsert(rows);
  if (error) throw error;
}
