import { ContactSubmission } from '../models/ContactSubmission.js';
import { env } from '../config/env.js';
import { escapeHtml, sendMail } from './mailService.js';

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
  if (!env.supportEmail) {
    throw new Error('SUPPORT_EMAIL is not configured.');
  }
  await sendMail({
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
