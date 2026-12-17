import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { sendMail } from './mailService.js';

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  monthlyReportEnabled: boolean;
};

export function publicUser(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  monthlyReportEnabled?: boolean;
}): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    monthlyReportEnabled: user.monthlyReportEnabled ?? true,
  };
}

export function createToken(userId: string): string {
  if (!env.jwtSecret) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }
  return jwt.sign({}, env.jwtSecret, {
    subject: userId,
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function register(name: string, email: string, password: string): Promise<PublicUser> {
  const existing = await User.findOne({ email });
  if (existing) throw new HttpError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  return publicUser(user);
}

export async function login(email: string, password: string): Promise<PublicUser> {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  return publicUser(user);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email });
  if (!user) return;

  const token = randomBytes(32).toString('hex');
  const passwordResetHash = createHash('sha256').update(token).digest('hex');
  const passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await User.updateOne(
    { _id: user._id },
    { passwordResetHash, passwordResetExpiresAt },
  );

  const resetUrl = `${env.clientOrigin}/reset-password/${token}`;
  await sendMail({
    to: user.email,
    subject: 'Reset your Pennywise password',
    text: `Reset your Pennywise password using this link: ${resetUrl}\n\nThis link expires in 30 minutes.`,
    html: `<p>Reset your Pennywise password using the link below.</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes.</p>`,
  });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const passwordResetHash = createHash('sha256').update(token).digest('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.findOneAndUpdate(
    {
      passwordResetHash,
      passwordResetExpiresAt: { $gt: new Date() },
    },
    {
      passwordHash,
      $unset: {
        passwordResetHash: 1,
        passwordResetExpiresAt: 1,
      },
    },
  );

  if (!user) {
    throw new HttpError(
      400,
      'This password reset link is invalid or expired.',
      'INVALID_RESET_TOKEN',
    );
  }
}

export async function googleLogin(credential: string): Promise<PublicUser> {
  if (!env.googleClientId) {
    throw new HttpError(
      503,
      'Google login is not configured.',
      'GOOGLE_LOGIN_NOT_CONFIGURED',
    );
  }

  let payload;
  try {
    const ticket = await new OAuth2Client(env.googleClientId).verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, 'Google login failed.', 'INVALID_GOOGLE_TOKEN');
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new HttpError(401, 'Google login failed.', 'INVALID_GOOGLE_TOKEN');
  }

  let user = await User.findOne({ googleId: payload.sub });
  if (!user) {
    user = await User.findOne({ email: payload.email.toLowerCase() });
    if (user) {
      user.googleId = payload.sub;
      await user.save();
    } else {
      user = await User.create({
        name: payload.name ?? payload.email.split('@')[0] ?? 'Pennywise User',
        email: payload.email.toLowerCase(),
        googleId: payload.sub,
      });
    }
  }

  return publicUser(user);
}

export async function findUserById(id: string): Promise<PublicUser | null> {
  const user = await User.findById(id);
  return user ? publicUser(user) : null;
}

export async function updateMonthlyReportPreference(
  id: string,
  enabled: boolean,
): Promise<PublicUser | null> {
  const user = await User.findByIdAndUpdate(
    id,
    { monthlyReportEnabled: enabled },
    { returnDocument: 'after' },
  );
  return user ? publicUser(user) : null;
}
