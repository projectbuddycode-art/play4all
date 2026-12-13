const DEFAULT_VERSION = "v22.0";

export type WhatsAppStatus = "not_configured" | "connected" | "error" | "test_mode";

export function whatsappEnv() {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";
  const businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() ?? "";
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim() ?? "";
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN?.trim() ?? "";
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || DEFAULT_VERSION;
  const testMode = process.env.WHATSAPP_TEST_MODE === "true";
  const configured = Boolean(accessToken && phoneNumberId && appSecret && verifyToken);
  const status: WhatsAppStatus = !configured ? "not_configured" : testMode ? "test_mode" : "connected";
  return {
    accessToken,
    phoneNumberId,
    businessAccountId,
    appSecret,
    verifyToken,
    apiVersion,
    testMode,
    configured,
    status,
    graphBase: `https://graph.facebook.com/${apiVersion}`,
  };
}

export function whatsappPublicStatus() {
  const env = whatsappEnv();
  return {
    status: env.status,
    configured: env.configured,
    testMode: env.testMode,
    apiVersion: env.apiVersion,
    phoneNumberIdSet: Boolean(env.phoneNumberId),
    businessAccountIdSet: Boolean(env.businessAccountId),
    accessTokenSet: Boolean(env.accessToken),
    appSecretSet: Boolean(env.appSecret),
    verifyTokenSet: Boolean(env.verifyToken),
  };
}
