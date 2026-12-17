import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { api, errorMessage } from '../api/client';

const schema = z.object({
  email: z.string().email('Enter a valid email address.').max(254),
});

type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const submit = async (values: Values) => {
    setServerError('');
    try {
      await api.post('/auth/forgot-password', { email: values.email });
      setSuccess(true);
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="brand">
          <img src="/pennywise-icon.svg" alt="" />
          <span>Pennywise</span>
        </div>
        <h1>Forgot your password?</h1>
        <p>Enter your email and we’ll send you a password reset link.</p>
        {success ? (
          <div role="status" className="success">
            If an account exists for that email, a password reset link has been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit(submit)}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" {...register('email')} />
              {errors.email && <small>{errors.email.message}</small>}
            </div>
            {serverError && <div role="alert" className="error">{serverError}</div>}
            <button className="primary" disabled={isSubmitting}>Send reset link</button>
          </form>
        )}
        <Link to="/login">Back to sign in</Link>
      </section>
    </div>
  );
}
