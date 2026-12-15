import { ContactSubmission } from '../models/ContactSubmission.js';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export type ContactInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export async function createContactSubmission(input: ContactInput) {
  return ContactSubmission.create(input);
}

export async function sendContactEmail(input: ContactInput): Promise<void> {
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
    from: `"Pennywise Contact" <${env.supportEmail}>`,
    to: env.supportEmail,
    replyTo: input.email,
    subject: `[Pennywise] ${input.subject}`,
    text: [
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Subject: ${input.subject}`,
      '',
      input.message,
    ].join('\n'),
    html: [
      `<p><strong>Name:</strong> ${escapeHtml(input.name)}</p>`,
      `<p><strong>Email:</strong> ${escapeHtml(input.email)}</p>`,
      `<p><strong>Subject:</strong> ${escapeHtml(input.subject)}</p>`,
      `<hr/><p>${escapeHtml(input.message).replace(/\n/g, '<br/>')}</p>`,
    ].join(''),
  });
}

export async function updateContactEmailStatus(
  id: string,
  status: 'sent' | 'failed',
  error?: string,
) {
  await ContactSubmission.findByIdAndUpdate(id, {
    emailStatus: status,
    ...(status === 'sent'
      ? { emailSentAt: new Date(), $unset: { emailError: 1 } }
      : { emailError: error?.slice(0, 500) }),
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
