// Credential-dependent integrations: frontend screens + this backend
// abstraction are built and ready (Zain, 31 Dec 2026). Add provider keys in
// env to activate; until then every call reports configuration-required and
// nothing is fake-sent.
const cfg = () => ({
  ai: { configured: !!process.env.AI_PROVIDER_API_KEY, env: ['AI_PROVIDER_API_KEY', 'AI_PROVIDER_MODEL'], note: 'Rule-based concierge runs now; provider upgrades language understanding.' },
  cloudinary: { configured: !!process.env.CLOUDINARY_URL, env: ['CLOUDINARY_URL'], note: 'Local/demo media now; Cloudinary for production uploads.' },
  email: { configured: !!(process.env.RESEND_API_KEY || process.env.SMTP_HOST), env: ['RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS'], note: 'In-app notifications work now.' },
  sms: { configured: !!process.env.SMS_PROVIDER_API_KEY, env: ['SMS_PROVIDER_API_KEY'], note: 'No SMS is sent until configured.' },
  whatsapp: { configured: !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID), env: ['WHATSAPP_TOKEN', 'WHATSAPP_PHONE_ID'], note: 'Click-to-chat links work; Business API messaging needs tokens.' },
  mapbox: { configured: !!process.env.MAPBOX_TOKEN, env: ['MAPBOX_TOKEN'], note: 'Leaflet + OpenStreetMap runs now.' },
  payment: { configured: !!process.env.PAYMENT_PROVIDER_KEY, env: ['PAYMENT_PROVIDER_KEY'], note: 'No fake payment success; records only until a verified provider is connected.' }
});
export const integrationStatus = () => cfg();
export async function sendExternal(channel, payload) {
  const c = cfg()[channel];
  if (!c) return { ok: false, error: 'Unknown channel' };
  if (!c.configured) return { ok: false, status: 'configuration-required', channel, env: c.env, note: c.note };
  // TODO(provider): implement the verified provider API call here with env keys.
  return { ok: false, status: 'provider-call-not-implemented', channel };
}
