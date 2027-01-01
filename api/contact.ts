/**
 * Serverless API endpoint for CVora contact form submissions via Resend.
 * Deployable on Vercel (api/contact.ts) or adapted for Netlify/Cloudflare Workers.
 *
 * Required environment variables on your host:
 *   RESEND_API_KEY       - Your Resend API key (keep secret, never expose in frontend)
 *   RESEND_FROM_EMAIL    - Verified sender address (default: noreply@webmindr.com)
 *   CONTACT_TO_EMAIL     - Destination inbox (default: support@freecvsite.cv)
 */

interface ContactRequestBody {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@webmindr.com';
  const toEmail = process.env.CONTACT_TO_EMAIL || 'support@freecvsite.cv';

  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'Email service is not configured on the server (missing RESEND_API_KEY).' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: ContactRequestBody;
  try {
    body = (await req.json()) as ContactRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const subject = (body.subject || 'CVora Contact Inquiry').trim();
  const message = (body.message || '').trim();

  if (!name || !email || !message) {
    return new Response(JSON.stringify({ error: 'Name, email, and message are required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ error: 'Please provide a valid email address.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const safeHtml = (str: string) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');

  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `CVora Contact <${fromEmail}>`,
      to: [toEmail],
      reply_to: email,
      subject: `[CVora] ${subject} — ${name}`,
      html: `
        <div style="font-family: Inter, Arial, sans-serif; color: #172033; line-height: 1.6;">
          <h2 style="color: #14243A; margin-bottom: 12px;">New Contact Form Message</h2>
          <p><strong>Name:</strong> ${safeHtml(name)}</p>
          <p><strong>Email:</strong> ${safeHtml(email)}</p>
          <p><strong>Subject:</strong> ${safeHtml(subject)}</p>
          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 16px 0;" />
          <p>${safeHtml(message)}</p>
        </div>
      `,
      text: `New Contact Form Message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
    }),
  });

  if (!resendResponse.ok) {
    const errText = await resendResponse.text();
    return new Response(JSON.stringify({ error: 'Failed to send email via Resend.', details: errText }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const data = (await resendResponse.json()) as { id?: string };
  return new Response(JSON.stringify({ ok: true, id: data.id }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
