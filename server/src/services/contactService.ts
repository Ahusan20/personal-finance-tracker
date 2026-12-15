import { ContactSubmission } from '../models/ContactSubmission.js';

export type ContactInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export async function createContactSubmission(input: ContactInput) {
  return ContactSubmission.create(input);
}
