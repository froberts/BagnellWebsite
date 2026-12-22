// Cloudflare Pages Function: receives quote requests and emails them to the shop.
// Environment variables (set in the Cloudflare Pages dashboard, never in code):
//   RESEND_API_KEY     API key for the Resend email service
//   QUOTE_TO_EMAIL     where the shop receives requests
//   QUOTE_FROM_EMAIL   a verified sender, e.g. "Bagnell Metalworks <quotes@yourdomain.com>"
//   TURNSTILE_SECRET   (optional) Cloudflare Turnstile secret key; checked if present
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAX_FILES_BYTES = 8 * 1024 * 1024;

const LABELS = {
  formType: 'Request type', projectType: 'Service', material: 'Material', style: 'Style', feet: 'Length (ft)', corners: 'Corners/turns',
  location: 'Location', setting: 'Indoor/outdoor', finish: 'Finish', color: 'Color', install: 'Install?', estimateLow: 'Estimate low ($)', estimateHigh: 'Estimate high ($)',
  industry: 'Industry', itemKind: 'Item', grade: 'Material grade', quantity: 'Quantity', details: 'Details', timeline: 'Timeline',
  name: 'Name', company: 'Company', phone: 'Phone', email: 'Email', zip: 'ZIP', contactPref: 'Preferred contact',
};

export async function onRequestPost({ request, env }) {
  let form;
  try { form = await request.formData(); } catch { return json({ ok: false, error: 'Could not read the form.' }, 400); }

  // Spam trap: real people never fill the hidden field. Pretend success.
  if (form.get('website')) return json({ ok: true });

  if (env.TURNSTILE_SECRET) {
    const token = form.get('cf-turnstile-response');
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(token || ''), remoteip: request.headers.get('CF-Connecting-IP') || '' }),
    }).then((r) => r.json()).catch(() => ({ success: false }));
    if (!check.success) return json({ ok: false, error: 'Spam check failed. Please try again.' }, 400);
  }

  const get = (k) => String(form.get(k) ?? '').trim().slice(0, 4000);
  const name = get('name'), email = get('email'), phone = get('phone');
  if (!name || !phone || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: 'Please enter your name, phone and a valid email.' }, 400);

  const attachments = [];
  let bytes = 0;
  for (const f of form.getAll('files')) {
    if (typeof f === 'string' || !f.size) continue;
    bytes += f.size;
    if (bytes > MAX_FILES_BYTES || attachments.length >= 5) return json({ ok: false, error: 'Attachments are too large.' }, 400);
    const buf = new Uint8Array(await f.arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    attachments.push({ filename: String(f.name).replace(/[^\w.\- ]/g, '_').slice(0, 80), content: btoa(bin) });
  }

  const rows = Object.keys(LABELS).filter((k) => get(k)).map((k) => `<tr><td style="padding:4px 12px 4px 0"><b>${LABELS[k]}</b></td><td>${esc(get(k)).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const type = get('formType') === 'handrail' ? 'Handrail quote' : 'Quote request';
  const html = `<h2>New ${type}</h2><table>${rows}</table>${attachments.length ? `<p>${attachments.length} attachment(s) included.</p>` : ''}`;

  if (!env.RESEND_API_KEY || !env.QUOTE_TO_EMAIL || !env.QUOTE_FROM_EMAIL) {
    console.log('Quote received (email not configured):', Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')));
    return json({ ok: false, error: 'Online quotes are not set up yet.' }, 503);
  }

  const send = (body) => fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(body),
  });

  const shop = await send({ from: env.QUOTE_FROM_EMAIL, to: [env.QUOTE_TO_EMAIL], reply_to: email, subject: `${type}: ${name} (${get('zip')})`, html, attachments });
  if (!shop.ok) return json({ ok: false, error: 'We could not send your request.' }, 502);

  // Confirmation to the customer (best effort).
  await send({
    from: env.QUOTE_FROM_EMAIL, to: [email], subject: 'We received your quote request',
    html: `<p>Hi ${esc(name)},</p><p>Thanks for contacting Bagnell Custom Metalworks. We received your request and will reply within one business day (Mon–Fri, 9–5).</p><p>If it's urgent, just call us.</p>`,
  }).catch(() => {});

  return json({ ok: true });
}
