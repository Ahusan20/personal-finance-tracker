import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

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
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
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
