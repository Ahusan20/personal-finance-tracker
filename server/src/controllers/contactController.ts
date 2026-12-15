import type { NextFunction, Request, Response } from 'express';
import { createContactSubmission } from '../services/contactService.js';
import { contactSchema } from '../utils/validation.js';

export async function createContactController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = contactSchema.parse(req.body);
    await createContactSubmission({
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
    });
    res.status(201).json({
      message: 'Your message has been received. We will respond soon.',
    });
  } catch (error) {
    next(error);
  }
}
