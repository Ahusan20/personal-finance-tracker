import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { api, errorMessage } from '../api/client';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(50),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  subject: z.string().trim().min(3, 'Add a short subject.').max(120),
  message: z.string().trim().min(10, 'Tell us a little more.').max(2000),
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof schema>;

export function ContactPage() {
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const message = watch('message') ?? '';

  const submit = async (values: FormValues) => {
    setServerError('');
    setSuccess('');
    try {
      const response = await api.post<{ message: string }>('/contact', values);
      setSuccess(response.data.message);
      reset();
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  return (
    <div className="contact-page">
      <header className="contact-header">
        <Link className="brand" to="/login">
          <img src="/pennywise-icon.svg" alt="" />
          <span>Pennywise</span>
        </Link>
        <Link className="contact-back" to="/login">Back to sign in</Link>
      </header>

      <main className="contact-content">
        <section className="contact-intro">
          <div className="contact-eyebrow">Contact us</div>
          <h1>Let&apos;s make your money journey clearer.</h1>
          <p>
            Have a question, found a bug, or want to share feedback? Send us a
            message and the Pennywise team will take a look.
          </p>
          <div className="contact-facts">
            <article>
              <Mail size={20} aria-hidden="true" />
              <div><b>Support messages</b><span>We review every submission</span></div>
            </article>
            <article>
              <ShieldCheck size={20} aria-hidden="true" />
              <div><b>Privacy minded</b><span>Your details stay private</span></div>
            </article>
            <article>
              <MessageSquareText size={20} aria-hidden="true" />
              <div><b>Helpful responses</b><span>Clear answers, no jargon</span></div>
            </article>
          </div>
        </section>

        <section className="contact-card">
          <h2>Send a message</h2>
          <p>Complete the form below and we&apos;ll get back to you.</p>
          <form className="contact-form" onSubmit={handleSubmit(submit)}>
            <div className="contact-field-row">
              <div className="field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" autoComplete="name" {...register('name')} />
                {errors.name && <small>{errors.name.message}</small>}
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && <small>{errors.email.message}</small>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="contact-subject">Subject</label>
              <input id="contact-subject" {...register('subject')} />
              {errors.subject && <small>{errors.subject.message}</small>}
            </div>
            <div className="field">
              <div className="contact-label-row">
                <label htmlFor="contact-message">Message</label>
                <span>{message.length}/2000</span>
              </div>
              <textarea
                id="contact-message"
                rows={7}
                maxLength={2000}
                {...register('message')}
              />
              {errors.message && <small>{errors.message.message}</small>}
            </div>
            <div className="contact-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" tabIndex={-1} {...register('website')} />
            </div>
            {serverError && (
              <div className="error" role="alert">{serverError}</div>
            )}
            {success && (
              <div className="contact-success" role="status">{success}</div>
            )}
            <button className="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
