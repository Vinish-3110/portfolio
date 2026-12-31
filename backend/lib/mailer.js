const nodemailer = require('nodemailer');

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ENQUIRY_EMAIL_TO, ENQUIRY_EMAIL_FROM } = process.env;

const transport = SMTP_HOST && ENQUIRY_EMAIL_TO
  ? nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  })
  : null;

// Email is optional. The enquiry is already saved, so a mail failure is only logged.
const notifyEnquiry = async ({ name, email, message }) => {
  if (!transport) return;
  try {
    await transport.sendMail({
      from: ENQUIRY_EMAIL_FROM || SMTP_USER,
      to: ENQUIRY_EMAIL_TO,
      replyTo: { name, address: email },
      subject: `Portfolio enquiry from ${name}`,
      text: `${name} <${email}>\n\n${message}`,
    });
  } catch (error) {
    console.error('Enquiry email failed:', error.message);
  }
};

module.exports = { notifyEnquiry };
