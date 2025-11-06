import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Configuration du transporteur SMTP
let transporterConfig;
if (process.env.SMTP_HOST) {
  transporterConfig = {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: process.env.EMAIL_USER
      ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      : undefined,
  };
} else {
  // fallback to Gmail using service (requires app password or OAuth)
  transporterConfig = {
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  };
}

const transporter = nodemailer.createTransport(transporterConfig);

// Fonction d'envoi d'alerte
export const sendAccidentAlert = async (report) => {
  const subject = `🚨 Urgent: Accident signalé (${report.severity.toUpperCase()})`;
  const message = `
    Un nouvel accident vient d'être signalé :
    -----------------------------------------
    🆔 ID: ${report.id}
    👤 Utilisateur: ${report.user_id}
    📍 Localisation: [${report.gps_lat}, ${report.gps_long}]
    🔥 Gravité: ${report.severity}
    📝 Description: ${report.description}
    📅 Date: ${new Date(report.createdAt).toLocaleString()}
  `;

  // Normaliser la gravité
  const sev = (report.severity || '').toString().toLowerCase();
  const isSevere = sev === 'sévère' || sev === 'severe' || sev === 'sévere' || sev === 'sev ere' || sev === 'sévère' || sev === 'sévère';

  // Construire la liste des destinataires à partir des env vars si gravité élevée
  const recipients = [];
  if (isSevere) {
    if (process.env.POLICE_EMAIL) recipients.push(process.env.POLICE_EMAIL);
    if (process.env.HOSPITAL_EMAIL) recipients.push(process.env.HOSPITAL_EMAIL);
    if (process.env.ADMIN_EMAIL) recipients.push(process.env.ADMIN_EMAIL);
  }

  if (recipients.length === 0) return;

  try {
    await transporter.sendMail({
      from: `"Accident Alert System" <${process.env.EMAIL_USER}>`,
      to: recipients.join(','),
      subject,
      text: message,
    });

    console.log(`📩 Alerte envoyée à : ${recipients.join(', ')}`);
  } catch (error) {
    console.error('❌ Erreur lors de l’envoi du mail :', error);
  }
};
