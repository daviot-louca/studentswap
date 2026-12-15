import nodemailer from "nodemailer";

/*
 * Transport SMTP (Brevo).
 * Identifiants dans backend/.env :
 * SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM
 */
let transporter = null;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  // Tests : aucun email réel n'est envoyé (adresses fictives)
  if (process.env.NODE_ENV === "test") {
    transporter = nodemailer.createTransport({ jsonTransport: true });
    return transporter;
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    const error = new Error("Envoi d'email non configuré.");
    error.statusCode = 500;
    throw error;
  }

  const port = Number(process.env.SMTP_PORT) || 587;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp-relay.brevo.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
};

export const sendMail = async ({ to, subject, html, text }) =>
  getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
    text,
  });
