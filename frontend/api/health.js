const { verifySmtp } = require('./_lib/mail');

// GET /api/health               -> shows whether the SMTP variables are set
// GET /api/health?verify=1      -> also tries to log in to the SMTP server
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const body = {
    ok: true,
    service: 'diesel-preview-api',
    smtpConfigured: configured,
    ownerAllowlistActive: Boolean((process.env.ALLOWED_OWNER_EMAILS || '').trim()),
  };
  if (configured && req.query && req.query.verify) {
    Object.assign(body, await verifySmtp());
  }
  res.status(200).json(body);
};
