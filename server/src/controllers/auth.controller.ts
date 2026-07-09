import crypto from 'crypto';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/respond';
import { Admin } from '../models/Admin';
import { Student } from '../models/Student';
import {
  ADMIN_COOKIE,
  STUDENT_COOKIE,
  cookieOptions,
  clearCookieOptions,
  signToken,
} from '../utils/jwt';
import { recordAudit } from '../services/audit.service';
import { verifyEligibility } from '../services/student.service';
import { normalizeEmail, normalizeRegNumber } from '../utils/regNumber';

// ---------- Admin ----------
export const adminLogin = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body as { username: string; password: string };
  const admin = await Admin.findOne({ username: username.toLowerCase().trim() }).select('+password');

  // Constant-ish failure path — same message whether user missing or wrong password.
  if (!admin || !admin.isActive || !(await admin.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid username or password');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken({ sub: admin.id, principal: 'admin', role: admin.role });
  res.cookie(ADMIN_COOKIE, token, cookieOptions());

  await recordAudit(
    { ...req, admin: { id: admin.id, username: admin.username, role: admin.role } } as Request,
    { action: 'admin.login', resourceType: 'Admin', resourceId: admin.id },
  );

  ok(res, {
    admin: { id: admin.id, username: admin.username, fullName: admin.fullName, role: admin.role },
  });
});

export const adminLogout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(ADMIN_COOKIE, clearCookieOptions());
  ok(res, { message: 'Signed out' });
});

export const adminMe = asyncHandler(async (req: Request, res: Response) => {
  const admin = await Admin.findById(req.admin!.id);
  if (!admin) throw ApiError.unauthorized();
  ok(res, {
    admin: { id: admin.id, username: admin.username, fullName: admin.fullName, role: admin.role },
  });
});

// ---------- Student ----------
export const studentRegister = asyncHandler(async (req: Request, res: Response) => {
  const { registrationNumber, email, password } = req.body as {
    registrationNumber: string;
    email: string;
    password: string;
  };

  const reg = normalizeRegNumber(registrationNumber);
  const mail = normalizeEmail(email);

  // Must exist in imported faculty records and be eligible.
  const { student } = await verifyEligibility(reg, mail);

  if (student.hasRegistered) {
    throw ApiError.conflict('An account already exists for this registration number. Please sign in.');
  }

  // Guard against the email being taken by another account.
  const emailOwner = await Student.findOne({ email: mail });
  if (emailOwner && emailOwner.id !== student.id) {
    throw ApiError.conflict('This email is already registered to another account.');
  }

  student.email = mail;
  student.password = password;
  student.hasRegistered = true;
  student.isVerified = true;
  await student.save();

  const token = signToken({ sub: student.id, principal: 'student' });
  res.cookie(STUDENT_COOKIE, token, cookieOptions());

  ok(
    res,
    {
      student: {
        id: student.id,
        fullName: student.fullName,
        registrationNumber: student.registrationNumber,
        department: student.department,
        level: student.level,
      },
    },
    201,
  );
});

export const studentLogin = asyncHandler(async (req: Request, res: Response) => {
  const { identifier, password } = req.body as { identifier: string; password: string };
  const value = identifier.trim();

  const query = value.includes('@')
    ? { email: normalizeEmail(value) }
    : { registrationNumber: normalizeRegNumber(value) };

  const student = await Student.findOne(query).select('+password');
  if (!student || !student.hasRegistered || !(await student.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid credentials');
  }
  if (!student.isEligible) {
    throw ApiError.forbidden('Your voter eligibility is inactive. Please contact NACOSIECO.');
  }

  const token = signToken({ sub: student.id, principal: 'student' });
  res.cookie(STUDENT_COOKIE, token, cookieOptions());

  ok(res, {
    student: {
      id: student.id,
      fullName: student.fullName,
      registrationNumber: student.registrationNumber,
      department: student.department,
      level: student.level,
    },
  });
});

export const studentLogout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(STUDENT_COOKIE, clearCookieOptions());
  ok(res, { message: 'Signed out' });
});

export const studentMe = asyncHandler(async (req: Request, res: Response) => {
  const student = await Student.findById(req.student!.id);
  if (!student) throw ApiError.unauthorized();
  ok(res, {
    student: {
      id: student.id,
      fullName: student.fullName,
      registrationNumber: student.registrationNumber,
      email: student.email,
      department: student.department,
      level: student.level,
      isEligible: student.isEligible,
    },
  });
});

// Public: check eligibility (used on the registration page before submitting).
export const checkEligibility = asyncHandler(async (req: Request, res: Response) => {
  const { registrationNumber, email } = req.body as { registrationNumber: string; email?: string };
  const { student } = await verifyEligibility(registrationNumber, email);
  ok(res, {
    eligible: true,
    alreadyRegistered: student.hasRegistered,
    student: {
      fullName: student.fullName,
      registrationNumber: student.registrationNumber,
      department: student.department,
      level: student.level,
    },
  });
});

// ---------- Password reset (token returned in dev; email out of scope) ----------
export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { identifier } = req.body as { identifier: string };
  const value = identifier.trim();
  const query = value.includes('@')
    ? { email: normalizeEmail(value) }
    : { registrationNumber: normalizeRegNumber(value) };

  const student = await Student.findOne(query);

  // Always respond the same way to avoid leaking which accounts exist.
  const genericResponse = {
    message: 'If an account exists, password reset instructions have been generated.',
  };

  if (!student || !student.hasRegistered) {
    return ok(res, genericResponse);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  student.resetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  student.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min
  await student.save();

  // In production, email `rawToken` as a link. For local dev we return it directly.
  return ok(res, {
    ...genericResponse,
    devResetToken: process.env.NODE_ENV === 'production' ? undefined : rawToken,
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const student = await Student.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');

  if (!student) throw ApiError.badRequest('This reset link is invalid or has expired');

  student.password = password;
  student.resetTokenHash = undefined;
  student.resetTokenExpires = undefined;
  await student.save();

  ok(res, { message: 'Your password has been reset. You can now sign in.' });
});
