import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimit';
import { requireAdmin, requireStudent } from '../middleware/auth';
import {
  adminLoginSchema,
  studentRegisterSchema,
  studentLoginSchema,
  verifyEligibilitySchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/schemas';

const router = Router();

// Admin
router.post('/admin/login', authLimiter, validate(adminLoginSchema), auth.adminLogin);
router.post('/admin/logout', auth.adminLogout);
router.get('/admin/me', requireAdmin, auth.adminMe);

// Student
router.post('/student/register', authLimiter, validate(studentRegisterSchema), auth.studentRegister);
router.post('/student/login', authLimiter, validate(studentLoginSchema), auth.studentLogin);
router.post('/student/logout', auth.studentLogout);
router.get('/student/me', requireStudent, auth.studentMe);
router.post('/student/verify', authLimiter, validate(verifyEligibilitySchema), auth.checkEligibility);

// Password reset
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), auth.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), auth.resetPassword);

export default router;
