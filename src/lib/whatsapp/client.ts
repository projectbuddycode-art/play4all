import { whatsappEnv } from "./config";

type GraphError = { error?: { message?: string; code?: number } };

export async function graphPost<T>(path: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const env = whatsappEnv();
  if (!env.configured) return { ok: false, error: "WhatsApp is not configured." };
  if (env.testMode) {
    return { ok: true, data: { messages: [{ id: `test_${Date.now()}` }] } as T };
  }
  const res = await fetch(`${env.graphBase}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as T & GraphError;
  if (!res.ok) {
    return { ok: false, error: json.error?.message || `WhatsApp API error (${res.status}).` };
  }
  return { ok: true, data: json };
}

export async function sendTextMessage(to: string, body: string) {
  const env = whatsappEnv();
  return graphPost<{ messages?: { id: string }[] }>(`${env.phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: { preview_url: false, body },
  });
}

export async function sendTemplateMessage(
  to: string,
  templateName: string,
  language: string,
  variables: string[],
) {
  const env = whatsappEnv();
  const components =
    variables.length > 0
      ? [
          {
            type: "body",
            parameters: variables.map((text) => ({ type: "text", text })),
          },
        ]
      : undefined;
  return graphPost<{ messages?: { id: string }[] }>(`${env.phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: language },
      ...(components ? { components } : {}),
    },
  });
}

export function extractMessageId(data: { messages?: { id: string }[] } | unknown) {
  if (data && typeof data === "object" && "messages" in data) {
    const messages = (data as { messages?: { id: string }[] }).messages;
    return messages?.[0]?.id ?? null;
  }
  return null;
}
