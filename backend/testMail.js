require('dotenv').config();
const nodemailer = require('nodemailer');

const to = process.argv[2] || process.env.SMTP_USER;
const from = (process.env.FROM_EMAIL || process.env.SMTP_USER || '').trim();
const fromName = (process.env.FROM_NAME || 'Hider Technology Dispatch').replace(/["\r\n]/g, '');

async function main() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('Missing SMTP_HOST, SMTP_USER or SMTP_PASS in backend/.env');
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  console.log(`Connecting to ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587} as ${process.env.SMTP_USER} ...`);
  await transporter.verify();
  console.log('SMTP login OK. Sending a test email to', to);

  const info = await transporter.sendMail({
    from: `"${fromName}" <${from}>`,
    to,
    subject: 'Dispatch preview: SMTP test',
    text: 'If you can read this, your SMTP settings work and dispatch emails will arrive.',
  });
  console.log('Sent. Message id:', info.messageId);
}

main().catch((error) => {
  console.error('Failed:', error.message);
  if (/Invalid login|535|Username and Password/i.test(error.message)) {
    console.error('Gmail needs an App Password (not your normal password) and 2-Step Verification turned on.');
  }
  process.exit(1);
});
