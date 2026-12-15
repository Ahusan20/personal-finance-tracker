import type { NextFunction, Request, Response } from 'express';
import {
  createContactSubmission,
  sendContactEmail,
  updateContactEmailStatus,
} from '../services/contactService.js';
import { HttpError } from '../utils/httpError.js';
import { contactSchema } from '../utils/validation.js';

export async function createContactController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = contactSchema.parse(req.body);
    const submission = await createContactSubmission({
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
    });
    try {
      await sendContactEmail(input);
      await updateContactEmailStatus(submission._id.toString(), 'sent');
      res.status(201).json({
        message: 'Your message has been sent. We will respond soon.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown email error';
      await updateContactEmailStatus(
        submission._id.toString(),
        'failed',
        message,
      );
      console.error('Contact email delivery failed:', message);
      next(
        new HttpError(
          503,
          'Your message was saved, but email delivery failed. Please try again later.',
          'EMAIL_DELIVERY_FAILED',
        ),
      );
    }
  } catch (error) {
    next(error);
  }
}
