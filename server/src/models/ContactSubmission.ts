import mongoose, { InferSchemaType, Model } from 'mongoose';

const contactSubmissionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'closed'],
      default: 'new',
      index: true,
    },
    emailStatus: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
      index: true,
    },
    emailSentAt: { type: Date },
    emailError: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);

contactSubmissionSchema.index({ createdAt: -1 });

export type ContactSubmissionDocument =
  InferSchemaType<typeof contactSubmissionSchema> & {
    _id: mongoose.Types.ObjectId;
  };

export const ContactSubmission: Model<ContactSubmissionDocument> =
  mongoose.models.ContactSubmission ??
  mongoose.model<ContactSubmissionDocument>(
    'ContactSubmission',
    contactSubmissionSchema,
  );
