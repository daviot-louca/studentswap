/*
 * Vérifie la configuration SMTP et envoie un email de test.
 * Usage : npm run test:smtp -- ton-email@exemple.com
 */
import "dotenv/config";
import nodemailer from "nodemailer";

const to = process.argv[2];

if (!to) {
  console.error("Usage : npm run test:smtp -- ton-email@exemple.com");
  process.exit(1);
}

const port = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp-relay.brevo.com",
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

try {
  await transporter.verify();
  console.log("Connexion SMTP OK.");

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Test SMTP Swapply",
    text: "Si tu lis ceci, l'envoi d'email fonctionne.",
  });

  console.log(`Email de test envoyé à ${to}.`);
} catch (error) {
  console.error("Échec SMTP :", error.message);
  process.exit(1);
}
