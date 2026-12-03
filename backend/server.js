require('dotenv').config();

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const PORT = Number(process.env.PORT) || 5000;
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const ALLOWED_OWNERS = (process.env.ALLOWED_OWNER_EMAILS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);
const BCC_EMAIL = (process.env.BCC_EMAIL || '').trim();
const FROM_EMAIL = (process.env.FROM_EMAIL || process.env.SMTP_USER || '').trim();
const FROM_NAME = (process.env.FROM_NAME || 'Hider Technology Dispatch').replace(/["\r\n]/g, '');
const ACCENT = '#F59E0B';

const app = express();

if (String(process.env.TRUST_PROXY).toLowerCase() === 'true') {
  app.set('trust proxy', 1);
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '50kb' }));

/* ------------------------------ Mail transport ------------------------------ */

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.warn('[mail] SMTP connection check failed:', error.message);
    console.warn('[mail] Check SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS in backend/.env');
  } else {
    console.log('[mail] SMTP connection verified. Ready to send.');
  }
});

function sendMail({ to, subject, text, html, replyTo }) {
  return transporter.sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    bcc: BCC_EMAIL || undefined,
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}

/* --------------------------------- Helpers --------------------------------- */

function clean(value, max) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanMultiline(value, max) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function telHref(phone) {
  const d = digits(phone);
  return d ? `tel:${d.length === 10 ? '+1' : '+'}${d}` : '';
}

function parseGps(location) {
  if (!location || typeof location !== 'object') return null;
  const lat = Number(location.lat);
  const lng = Number(location.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  const accuracy = Number(location.accuracy);
  return {
    lat,
    lng,
    accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
    // The link is rebuilt on the server from validated numbers, never trusted from the client.
    link: `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`,
  };
}

function checkOwner(ownerEmail) {
  if (!isEmail(ownerEmail)) {
    return { status: 400, error: 'A valid ownerEmail is required.' };
  }
  if (ALLOWED_OWNERS.length && !ALLOWED_OWNERS.includes(ownerEmail)) {
    return { status: 403, error: 'This recipient is not enabled for the preview engine.' };
  }
  return null;
}

/* ------------------------------- Rate limiting ------------------------------- */

const WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = Number(process.env.RATE_LIMIT_MAX) || 12;
const buckets = new Map();

function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const hits = (buckets.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= RATE_MAX) {
    return res.status(429).json({
      ok: false,
      error: 'Too many requests from this connection. Please call the shop directly.',
    });
  }
  hits.push(now);
  buckets.set(key, hits);
  return next();
}

setInterval(() => {
  const now = Date.now();
  buckets.forEach((hits, key) => {
    const fresh = hits.filter((t) => now - t < WINDOW_MS);
    if (fresh.length) buckets.set(key, fresh);
    else buckets.delete(key);
  });
}, 60 * 1000).unref();

/* ------------------------------- Email layout ------------------------------- */

function row(label, valueHtml) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #26262B;color:#9A9AA2;font-size:13px;width:150px;vertical-align:top;">${esc(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #26262B;color:#F5F5F7;font-size:15px;font-weight:600;vertical-align:top;">${valueHtml}</td>
    </tr>`;
}

function button(href, label, solid) {
  const style = solid
    ? `background:${ACCENT};color:#0A0A0A;`
    : 'background:transparent;color:#F5F5F7;border:1px solid #3A3A42;';
  return `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:10px;font-size:15px;font-weight:700;text-decoration:none;${style}">${esc(label)}</a>`;
}

function layout({ badge, heading, intro, rowsHtml, buttonsHtml, footer }) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#050505;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#0D0D0F;border:1px solid #26262B;border-radius:16px;">
      <tr>
        <td style="padding:28px 28px 8px;">
          <span style="display:inline-block;padding:5px 10px;border-radius:999px;background:${ACCENT};color:#0A0A0A;font-size:12px;font-weight:800;">${esc(badge)}</span>
          <h1 style="margin:16px 0 6px;color:#F5F5F7;font-size:24px;line-height:1.2;">${esc(heading)}</h1>
          <p style="margin:0 0 12px;color:#9A9AA2;font-size:14px;line-height:1.5;">${esc(intro)}</p>
        </td>
      </tr>
      <tr><td style="padding:0 28px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rowsHtml}</table></td></tr>
      <tr><td style="padding:22px 28px 8px;">${buttonsHtml}</td></tr>
      <tr><td style="padding:12px 28px 26px;color:#6B6B73;font-size:12px;line-height:1.5;">${esc(footer).replace('Hider Technology', '<a href="https://flow.hdama.org/" style="color:#9A9AA2;text-decoration:underline;">Hider Technology</a>')}</td></tr>
    </table>
  </body>
</html>`;
}

/* --------------------------------- Routes --------------------------------- */

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'diesel-preview-backend', time: new Date().toISOString() });
});

app.post('/api/dispatch', rateLimit, async (req, res) => {
  try {
    const b = req.body || {};
    const ownerEmail = clean(b.ownerEmail, 200).toLowerCase();
    const ownerProblem = checkOwner(ownerEmail);
    if (ownerProblem) return res.status(ownerProblem.status).json({ ok: false, error: ownerProblem.error });

    const businessName = clean(b.businessName, 120) || 'Your business';
    const driverName = clean(b.driverName, 100);
    const callbackPhone = clean(b.callbackPhone, 40);
    const equipmentType = clean(b.equipmentType, 80);
    const issue = clean(b.issue, 120);
    const urgency = b.urgency === 'emergency' ? 'emergency' : 'standard';
    const manualLocation = clean(b.manualLocation, 300);
    const notes = cleanMultiline(b.notes, 1000);
    const gps = parseGps(b.location);
    const lowAccuracy = Boolean(gps && gps.accuracy !== null && gps.accuracy > 200);

    if (driverName.length < 2) return res.status(400).json({ ok: false, error: 'Driver name is required.' });
    if (digits(callbackPhone).length < 10) {
      return res.status(400).json({ ok: false, error: 'A callback phone number with area code is required.' });
    }
    if (!equipmentType || !issue) {
      return res.status(400).json({ ok: false, error: 'Equipment type and breakdown issue are required.' });
    }
    if (!gps && manualLocation.length < 3) {
      return res.status(400).json({ ok: false, error: 'A GPS location or a highway/mile marker is required.' });
    }

    const urgencyLabel = urgency === 'emergency' ? 'Emergency: stuck now' : 'Can wait a few hours';
    const subject = `${urgency === 'emergency' ? '[URGENT] ' : ''}Roadside dispatch: ${equipmentType}, ${issue} (${driverName})`;

    const rows = [
      row('Priority', esc(urgencyLabel)),
      row('Driver / caller', esc(driverName)),
      row('Callback phone', `<a href="${esc(telHref(callbackPhone))}" style="color:${ACCENT};text-decoration:none;">${esc(callbackPhone)}</a>`),
      row('Equipment', esc(equipmentType)),
      row('Breakdown issue', esc(issue)),
    ];
    if (gps) {
      rows.push(
        row(
          'GPS pin',
          `<a href="${esc(gps.link)}" style="color:${ACCENT};text-decoration:none;">${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}</a>${
            gps.accuracy !== null ? ` <span style="color:#9A9AA2;font-weight:400;">(accuracy about ${Math.round(gps.accuracy * 3.28084)} ft)</span>` : ''
          }`
        )
      );
    }
    if (manualLocation) rows.push(row('Highway / mile marker', esc(manualLocation)));
    if (lowAccuracy) {
      rows.push(
        row('Location warning', `<span style="color:${ACCENT};">GPS accuracy is low (about ${Math.round(gps.accuracy * 3.28084)} ft). Confirm the exact spot by phone.</span>`)
      );
    }
    if (notes) rows.push(row('Notes', esc(notes).replace(/\n/g, '<br>')));

    const buttons = [
      button(telHref(callbackPhone), `Call ${driverName}`, true),
      gps ? button(gps.link, 'Open GPS pin in Google Maps', false) : '',
    ].join('');

    const html = layout({
      badge: urgency === 'emergency' ? 'URGENT DISPATCH' : 'ROADSIDE REQUEST',
      heading: `${driverName} needs help with a ${equipmentType.toLowerCase()}`,
      intro: `New request received through the ${businessName} website. Call the driver back as soon as you can.`,
      rowsHtml: rows.join(''),
      buttonsHtml: buttons,
      footer: `Sent from the live interactive preview built for ${businessName} by Hider Technology.`,
    });

    const text = [
      `${urgency === 'emergency' ? 'URGENT DISPATCH' : 'ROADSIDE REQUEST'} for ${businessName}`,
      '',
      `Priority: ${urgencyLabel}`,
      `Driver / caller: ${driverName}`,
      `Callback phone: ${callbackPhone}`,
      `Equipment: ${equipmentType}`,
      `Breakdown issue: ${issue}`,
      gps ? `GPS pin: ${gps.link}` : null,
      gps && gps.accuracy !== null ? `GPS accuracy: about ${Math.round(gps.accuracy * 3.28084)} ft` : null,
      manualLocation ? `Highway / mile marker: ${manualLocation}` : null,
      lowAccuracy ? 'WARNING: GPS accuracy is low. Confirm the exact location by phone.' : null,
      notes ? `Notes: ${notes}` : null,
      '',
      `Sent from the live interactive preview built for ${businessName} by Hider Technology (https://flow.hdama.org/).`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    await sendMail({ to: ownerEmail, subject, text, html });
    return res.json({ ok: true, message: 'Dispatch sent.' });
  } catch (error) {
    console.error('[dispatch] failed:', error);
    return res.status(500).json({
      ok: false,
      error: 'We could not send the dispatch email. Please call the shop directly.',
    });
  }
});

app.post('/api/fleet-inquiry', rateLimit, async (req, res) => {
  try {
    const b = req.body || {};
    const ownerEmail = clean(b.ownerEmail, 200).toLowerCase();
    const ownerProblem = checkOwner(ownerEmail);
    if (ownerProblem) return res.status(ownerProblem.status).json({ ok: false, error: ownerProblem.error });

    const businessName = clean(b.businessName, 120) || 'Your business';
    const companyName = clean(b.companyName, 120);
    const contactName = clean(b.contactName, 100);
    const contactPhone = clean(b.contactPhone, 40);
    const contactEmail = clean(b.contactEmail, 200).toLowerCase();
    const fleetSize = clean(b.fleetSize, 60);
    const yardLocation = clean(b.yardLocation, 200);
    const notes = cleanMultiline(b.notes, 2000);
    const serviceNeeds = Array.isArray(b.serviceNeeds)
      ? b.serviceNeeds.map((s) => clean(s, 80)).filter(Boolean).slice(0, 12)
      : [];

    if (companyName.length < 2) return res.status(400).json({ ok: false, error: 'Company name is required.' });
    if (contactName.length < 2) return res.status(400).json({ ok: false, error: 'Contact name is required.' });
    if (digits(contactPhone).length < 10) {
      return res.status(400).json({ ok: false, error: 'A contact phone number with area code is required.' });
    }
    if (!isEmail(contactEmail)) return res.status(400).json({ ok: false, error: 'A valid contact email is required.' });
    if (!serviceNeeds.length) {
      return res.status(400).json({ ok: false, error: 'Choose at least one service you need.' });
    }

    const subject = `Fleet account inquiry: ${companyName} (${fleetSize || 'size not given'})`;

    const rows = [
      row('Company', esc(companyName)),
      row('Contact', esc(contactName)),
      row('Phone', `<a href="${esc(telHref(contactPhone))}" style="color:${ACCENT};text-decoration:none;">${esc(contactPhone)}</a>`),
      row('Email', `<a href="mailto:${esc(contactEmail)}" style="color:${ACCENT};text-decoration:none;">${esc(contactEmail)}</a>`),
      row('Fleet size', esc(fleetSize || 'Not provided')),
      row('Services needed', serviceNeeds.map((s) => esc(s)).join('<br>')),
      row('Yard / location', esc(yardLocation || 'Not provided')),
    ];
    if (notes) rows.push(row('Notes', esc(notes).replace(/\n/g, '<br>')));

    const html = layout({
      badge: 'FLEET INQUIRY',
      heading: `${companyName} wants a scheduled maintenance program`,
      intro: `New fleet account request received through the ${businessName} website.`,
      rowsHtml: rows.join(''),
      buttonsHtml: [
        button(telHref(contactPhone), `Call ${contactName}`, true),
        button(`mailto:${contactEmail}`, 'Reply by email', false),
      ].join(''),
      footer: `Sent from the live interactive preview built for ${businessName} by Hider Technology.`,
    });

    const text = [
      `FLEET ACCOUNT INQUIRY for ${businessName}`,
      '',
      `Company: ${companyName}`,
      `Contact: ${contactName}`,
      `Phone: ${contactPhone}`,
      `Email: ${contactEmail}`,
      `Fleet size: ${fleetSize || 'Not provided'}`,
      `Services needed: ${serviceNeeds.join(', ')}`,
      `Yard / location: ${yardLocation || 'Not provided'}`,
      notes ? `Notes: ${notes}` : null,
      '',
      `Sent from the live interactive preview built for ${businessName} by Hider Technology (https://flow.hdama.org/).`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    await sendMail({ to: ownerEmail, subject, text, html, replyTo: contactEmail });
    return res.json({ ok: true, message: 'Fleet inquiry sent.' });
  } catch (error) {
    console.error('[fleet-inquiry] failed:', error);
    return res.status(500).json({
      ok: false,
      error: 'We could not send the inquiry. Please call the shop directly.',
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Not found.' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err && err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ ok: false, error: 'Origin not allowed.' });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'Invalid JSON body.' });
  }
  console.error('[server] unexpected error:', err);
  return res.status(500).json({ ok: false, error: 'Unexpected server error.' });
});

app.listen(PORT, () => {
  console.log(`[server] Dispatch API listening on http://localhost:${PORT}`);
});
