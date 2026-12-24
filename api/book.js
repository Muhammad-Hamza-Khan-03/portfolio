// Vercel Function: POST /api/book
// Sends a free call request to the site owner by email through Resend.
// Needs two environment variables in Vercel:
//   RESEND_API_KEY    an API key from resend.com
//   BOOKING_TO_EMAIL  the inbox that should receive requests
// Optional: BOOKING_FROM_EMAIL (defaults to Resend's test sender, which can
// only deliver to the email address of the Resend account itself).
// Without the two required variables it answers 503, and the page falls back
// to opening a prefilled email in the visitor's mail app.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, max, keepLines) {
  let text = String(value == null ? '' : value);
  text = keepLines ? text.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ') : text.replace(/[\u0000-\u001f\u007f]/g, ' ');
  return text.trim().slice(0, max);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};

  // Hidden field that people never fill in; bots often do.
  if (clean(body.company, 200)) return res.status(200).json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const message = clean(body.message, 1500, true);
  const time = clean(body.time, 200);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, message: 'Please add your name, a valid email and a short message.' });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_TO_EMAIL;
  if (!key || !to) {
    return res.status(503).json({ ok: false, message: 'Booking email is not set up yet.' });
  }

  const text = [
    'New free call request from the portfolio site.',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Preferred time: ' + (time || 'Not given'),
    '',
    'What they need help with:',
    message
  ].join('\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.BOOKING_FROM_EMAIL || 'Portfolio booking <onboarding@resend.dev>',
        to: [to],
        reply_to: email,
        subject: 'Free call request from ' + name,
        text
      })
    });
    if (!r.ok) {
      console.error('Resend returned', r.status, await r.text().catch(() => ''));
      return res.status(502).json({ ok: false, message: 'Could not send right now.' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Booking send failed', e && e.message);
    return res.status(502).json({ ok: false, message: 'Could not send right now.' });
  }
};
