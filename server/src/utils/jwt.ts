import jwt, { SignOptions } from 'jsonwebtoken';
import { CookieOptions } from 'express';
import { env } from '../config/env';
import { Role } from '../config/constants';

export type Principal = 'admin' | 'student';

export interface JwtPayload {
  sub: string; // user id
  principal: Principal;
  role?: Role; // present for admins
}

export const ADMIN_COOKIE = 'nacos_admin_token';
export const STUDENT_COOKIE = 'nacos_student_token';

export function signToken(payload: JwtPayload): string {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}

export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProd, // requires HTTPS in production
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: env.COOKIE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export function clearCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  };
}
