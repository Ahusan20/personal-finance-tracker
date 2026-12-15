import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export type MailOptions = {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
};

export async function sendMail(options: MailOptions): Promise<void> {
  if (!env.supportEmail || !env.supportEmailPass) {
    throw new HttpError(
      503,
      'Email delivery is not configured. Please try again later.',
      'EMAIL_NOT_CONFIGURED',
    );
  }

  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.supportEmail,
      pass: env.supportEmailPass,
    },
  });

  await transporter.sendMail({
    from: `"Pennywise" <${env.supportEmail}>`,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
