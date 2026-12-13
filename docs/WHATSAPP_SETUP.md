# WhatsApp Business Cloud API setup

This project uses the official Meta Cloud API only. It does not use WhatsApp Web scraping, QR sessions or unofficial libraries.

The public site still uses `wa.me` click-to-chat with `9920773308`. That is separate from the Cloud API inbox.

## 1. Create a Meta WhatsApp Business app

1. In [Meta for Developers](https://developers.facebook.com/), create an app with the **WhatsApp** product.
2. Add a WhatsApp Business Account and a phone number (or use the test number while developing).
3. Copy:
   - Permanent (or test) **access token** → `WHATSAPP_ACCESS_TOKEN`
   - **Phone number ID** → `WHATSAPP_PHONE_NUMBER_ID`
   - **WhatsApp Business Account ID** → `WHATSAPP_BUSINESS_ACCOUNT_ID`
   - App **secret** → `WHATSAPP_APP_SECRET`
4. Choose a verify token (a long random string) → `WHATSAPP_VERIFY_TOKEN`
5. Set `WHATSAPP_API_VERSION` to a current Graph version, for example `v22.0`. Do not pin an obsolete version.

Never store these in `NEXT_PUBLIC_` variables.

## 2. Webhook

Callback URL:

```
https://<your-domain>/api/webhooks/whatsapp
```

Verify token: the same value as `WHATSAPP_VERIFY_TOKEN`.

Subscribe to:

- `messages`

The `GET` handler answers Meta’s `hub.challenge`. The `POST` handler checks `X-Hub-Signature-256` against `WHATSAPP_APP_SECRET` and rejects invalid signatures.

## 3. Templates

Utility acknowledgements and any marketing templates must be submitted in Meta Business Manager and approved before send.

After approval, insert a row into `whatsapp_templates`:

```sql
insert into whatsapp_templates (template_name, language, category, approval_status)
values ('enquiry_ack', 'en', 'utility', 'approved');
```

The inbox will only offer **approved** templates. Marketing templates also require `customers.marketing_opt_in`.

Free-form replies are allowed only inside Meta’s 24-hour customer-service window. Outside that window the composer asks you to send a template.

## 4. Test inbound and outbound

1. Send a WhatsApp message to the business number.
2. Confirm a conversation appears in `/admin/whatsapp`.
3. Reply from the inbox while the 24-hour window is open.
4. Confirm delivery/read status updates arrive via the webhook.

Until credentials and a verified webhook are in place, Settings shows **Not configured**. That is expected. Do not treat the CRM as a live WhatsApp integration until you have completed this checklist.

## 5. Automations

In `/admin/settings`:

- Website acknowledgement is **off** by default. Enable only after a template/policy-safe message is approved and the visitor has opted in.
- Inbound messages create/update customers and conversations even when WhatsApp send is not configured, as long as the webhook can reach the app.
- STOP / UNSUBSCRIBE on inbound messages clears marketing opt-in.

## 6. Test mode

`WHATSAPP_TEST_MODE=true` records outbound messages in the CRM without calling Graph. Use it only in development.
