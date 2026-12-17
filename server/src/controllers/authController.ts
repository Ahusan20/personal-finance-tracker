import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import {
  createToken,
  findUserById,
  googleLogin,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  updateMonthlyReportPreference,
} from '../services/authService.js';
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../utils/validation.js';
import { getAuthenticatedUserId } from '../utils/auth.js';

function setToken(res: Response, userId: string): void {
  res.cookie('token', createToken(userId), {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 15 * 60 * 1000,
    path: '/',
  });
}

export async function registerController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body);
    const user = await register(input.name, input.email, input.password);
    setToken(res, user.id);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function loginController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body);
    const user = await login(input.email, input.password);
    setToken(res, user.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function forgotPasswordController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    await requestPasswordReset(input.email);
    res.json({
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPasswordController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = resetPasswordSchema.parse(req.body);
    await resetPassword(input.token, input.password);
    res.json({ message: 'Your password has been reset.' });
  } catch (error) {
    next(error);
  }
}

export async function googleLoginController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = googleLoginSchema.parse(req.body);
    const user = await googleLogin(input.credential);
    setToken(res, user.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export function logoutController(_req: Request, res: Response): void {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
  res.status(204).send();
}

export async function meController(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await findUserById(getAuthenticatedUserId(req));
    if (!user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function monthlyReportController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const enabled = req.body?.enabled === true;
    const user = await updateMonthlyReportPreference(
      getAuthenticatedUserId(req),
      enabled,
    );
    if (!user) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
}
