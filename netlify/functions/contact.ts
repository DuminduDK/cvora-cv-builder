/**
 * Netlify Function for CVora contact form submissions via Resend.
 * Automatically mapped to POST /api/contact via netlify.toml.
 *
 * Set these environment variables in Netlify Site Settings -> Environment Variables:
 *   RESEND_API_KEY       - Your Resend API key (keep secret)
 *   RESEND_FROM_EMAIL    - Verified sender (default: noreply@webmindr.com)
 *   CONTACT_TO_EMAIL     - Destination inbox (default: support@freecvsite.cv)
 */

interface NetlifyEvent {
  httpMethod: string;
  body: string | null;
}

interface NetlifyResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@webmindr.com';
  const toEmail = process.env.CONTACT_TO_EMAIL || 'support@freecvsite.cv';

  if (!apiKey) {
    return {
      statusCode: 503,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Email service is not configured (missing RESEND_API_KEY).' }),
    };
  }

  let payload: { name?: string; email?: string; subject?: string; message?: string };
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Invalid JSON request body.' }),
    };
  }

  const name = (payload.name || '').trim();
  const email = (payload.email || '').trim();
  const subject = (payload.subject || 'CVora Contact Inquiry').trim();
  const message = (payload.message || '').trim();

  if (!name || !email || !message) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Name, email, and message are required.' }),
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Please provide a valid email address.' }),
    };
  }

  const safeHtml = (str: string) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');

  try {
    const res = await fetch('https://api.resend.com/emails', {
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

    if (!res.ok) {
      const details = await res.text();
      return {
        statusCode: 502,
        headers: JSON_HEADERS,
        body: JSON.stringify({ error: 'Failed to send email via Resend.', details }),
      };
    }

    const data = (await res.json()) as { id?: string };
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: true, id: data.id }),
    };
  } catch {
    return {
      statusCode: 500,
      headers: JSON_HEADERS,
      body: JSON.stringify({ error: 'Unexpected error sending email.' }),
    };
  }
};
