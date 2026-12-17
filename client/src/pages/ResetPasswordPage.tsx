import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { api, errorMessage } from '../api/client';

const schema = z.object({
  password: z.string().min(8, 'Use at least 8 characters.').max(72),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
});

type Values = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const submit = async (values: Values) => {
    setServerError('');
    try {
      await api.post('/auth/reset-password', {
        token,
        password: values.password,
      });
      navigate('/login', { replace: true });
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
        <h1>Set a new password</h1>
        <p>Choose a strong password you haven’t used before.</p>
        <form onSubmit={handleSubmit(submit)}>
          <div className="field">
            <label htmlFor="password">New password</label>
            <input id="password" type="password" autoComplete="new-password" {...register('password')} />
            {errors.password && <small>{errors.password.message}</small>}
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && <small>{errors.confirmPassword.message}</small>}
          </div>
          {serverError && <div role="alert" className="error">{serverError}</div>}
          <button className="primary" disabled={isSubmitting || !token}>Reset password</button>
        </form>
        <Link to="/login">Back to sign in</Link>
      </section>
    </div>
  );
}
