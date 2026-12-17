import { zodResolver } from '@hookform/resolvers/zod';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { errorMessage } from '../api/client';
import { useAuth } from '../context/useAuth';

const schema = z.object({
  name: z.string().min(2).max(50).optional(),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

type Values = z.infer<typeof schema>;

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register, googleLogin } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const { register: field, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (values: Values) => {
    setServerError('');
    try {
      if (mode === 'login') await login(values.email, values.password);
      else await register(values.name ?? '', values.email, values.password);
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="brand">
          <img src="/pennywise-icon.svg" alt="" />
          <span>Pennywise</span>
        </div>
        <div className="auth-eyebrow">Personal finance, made clear</div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>{mode === 'login' ? 'Sign in to manage your money.' : 'Start tracking your finances today.'}</p>
        <form onSubmit={handleSubmit(submit)}>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" {...field('name')} />
              {errors.name && <small>{errors.name.message}</small>}
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" {...field('email')} />
            {errors.email && <small>{errors.email.message}</small>}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" {...field('password')} />
            {errors.password && <small>{errors.password.message}</small>}
          </div>
          {serverError && <div role="alert" className="error">{serverError}</div>}
          <button className="primary" disabled={isSubmitting}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        {mode === 'login' && googleClientId && (
          <>
            <div className="auth-divider"><span>or</span></div>
            <div className="google-login">
              <GoogleOAuthProvider clientId={googleClientId}>
                <GoogleLogin
                  theme="filled_blue"
                  size="large"
                  text="continue_with"
                  shape="pill"
                  logo_alignment="left"
                  width={340}
                  onSuccess={async ({ credential }) => {
                    setServerError('');
                    if (!credential) {
                      setServerError('Google login failed.');
                      return;
                    }
                    try {
                      await googleLogin(credential);
                    } catch (error) {
                      setServerError(errorMessage(error));
                    }
                  }}
                  onError={() => setServerError('Google login failed.')}
                  useOneTap={false}
                  containerProps={{ className: 'google-login-button' }}
                />
              </GoogleOAuthProvider>
            </div>
          </>
        )}
        <div className="auth-links">
          <Link to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign in'}
          </Link>
          {mode === 'login' && <Link to="/forgot-password">Forgot password?</Link>}
        </div>
        <Link to="/contact">Contact us</Link>
        {location.pathname === '/login' && <span className="demo-note">Secure cookie authentication</span>}
      </section>
    </div>
  );
}
