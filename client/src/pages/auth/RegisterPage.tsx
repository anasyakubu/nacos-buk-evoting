import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  Building2,
  GraduationCap,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/store/AuthContext';
import { useToast } from '@/store/ToastContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { BrandWordmark } from '@/components/Brand';
import Logo from "@/assets/nacos-logo.png"

const verifySchema = z.object({
  registrationNumber: z.string().min(4, 'Enter your registration number'),
});

const registerSchema = z
  .object({
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type VerifyForm = z.infer<typeof verifySchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface VerifiedStudent {
  fullName: string;
  registrationNumber: string;
  department: string;
  level?: string;
  email?: string;
}

export function RegisterPage() {
  const [verified, setVerified] = useState<VerifiedStudent | null>(null);
  const { registerStudent } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="text-center">
        <div className="flex justify-center">
          {/* <BrandWordmark size={44} /> */}
          <img src={Logo} alt='NACOS BUK' className='w-16' />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-charcoal-900">Register to vote</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          Verify your identity with your Faculty of Computing registration number.
        </p>
      </div>

      {/* Stepper */}
      <ol className="mt-8 flex items-center justify-center gap-2 text-xs font-medium">
        <Step active={!verified} done={!!verified} label="Verify" n={1} />
        <span className="h-px w-8 bg-charcoal-200" />
        <Step active={!!verified} done={false} label="Create account" n={2} />
      </ol>

      <div className="mt-6 card p-6">
        {!verified ? (
          <VerifyStep onVerified={setVerified} />
        ) : (
          <CreateStep
            student={verified}
            onBack={() => setVerified(null)}
            onDone={async (payload) => {
              await registerStudent(payload);
              toast.success('Registration successful. You can now vote.');
              navigate('/elections');
            }}
          />
        )}
      </div>

      <p className="mt-6 text-center text-sm text-charcoal-500">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-green-700 hover:text-green-800">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function Step({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${done
          ? 'bg-green-600 text-white'
          : active
            ? 'bg-green-700 text-white'
            : 'bg-charcoal-200 text-charcoal-600'
          }`}
      >
        {done ? <CheckCircle2 size={14} /> : n}
      </span>
      <span className={active || done ? 'text-charcoal-800' : 'text-charcoal-400'}>{label}</span>
    </li>
  );
}

function VerifyStep({ onVerified }: { onVerified: (s: VerifiedStudent) => void }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyForm>({ resolver: zodResolver(verifySchema) });

  const onSubmit = async (values: VerifyForm) => {
    try {
      const res = await api.post<{ eligible: boolean; student: VerifiedStudent }>(
        '/auth/student/verify',
        { registrationNumber: values.registrationNumber },
      );
      if (res.eligible) onVerified(res.student);
      else setError('registrationNumber', { message: 'This registration number is not eligible.' });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Verification failed. Please try again.';
      setError('registrationNumber', { message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex items-center gap-2 rounded-md bg-green-50 p-3 text-sm text-green-800">
        <UserCheck size={18} className="shrink-0" />
        Only students in the official faculty register may register.
      </div>

      <div className="mt-4">
        <label htmlFor="reg" className="label">
          Registration number
        </label>
        <input
          id="reg"
          className="input uppercase"
          placeholder="e.g. CST/22/IFT/00785"
          autoComplete="off"
          aria-invalid={!!errors.registrationNumber}
          {...register('registrationNumber')}
        />
        {errors.registrationNumber && (
          <p className="field-error">{errors.registrationNumber.message}</p>
        )}
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <LoadingSpinner size={18} className="text-white" />
        ) : (
          <>
            Verify eligibility <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}

function CreateStep({
  student,
  onBack,
  onDone,
}: {
  student: VerifiedStudent;
  onBack: () => void;
  onDone: (payload: {
    registrationNumber: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
}) {
  const [show, setShow] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: student.email || '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    try {
      await onDone({
        registrationNumber: student.registrationNumber,
        email: values.email ?? '',
        password: values.password ?? '',
        confirmPassword: values.confirmPassword ?? '',
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Registration failed.';
      setError('email', { message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="rounded-md border border-green-600/20 bg-green-50 p-4">
        <div className="flex items-center gap-2 text-green-800">
          <CheckCircle2 size={18} />
          <span className="text-sm font-semibold">Identity verified</span>
        </div>
        <p className="mt-2 font-display text-lg font-semibold text-charcoal-900">
          {student.fullName}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-600">
          <span className="font-mono">{student.registrationNumber}</span>
          <span className="inline-flex items-center gap-1">
            <Building2 size={12} /> {student.department}
          </span>
          {student.level && (
            <span className="inline-flex items-center gap-1">
              <GraduationCap size={12} /> {student.level}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="email" className="label">
          Email address
        </label>
        <input
          id="email"
          type="email"
          className="input"
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register('email')}
        />
        {errors.email && <p className="field-error">{errors.email.message}</p>}
      </div>

      <div className="mt-4">
        <label htmlFor="password" className="label">
          Create password
        </label>
        <div className="relative">
          <input
            id="password"
            type={show ? 'text' : 'password'}
            className="input pr-10"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-charcoal-400 hover:text-charcoal-700"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <div className="mt-4">
        <label htmlFor="confirm" className="label">
          Confirm password
        </label>
        <input
          id="confirm"
          type={show ? 'text' : 'password'}
          className="input"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
      </div>

      <div className="mt-6 flex gap-3">
        <button type="button" className="btn-secondary flex-1" onClick={onBack} disabled={isSubmitting}>
          Back
        </button>
        <button type="submit" className="btn-primary flex-1" disabled={isSubmitting}>
          {isSubmitting ? <LoadingSpinner size={18} className="text-white" /> : 'Create account'}
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-charcoal-400">
        <ShieldCheck size={13} /> Your details are protected and never shared.
      </p>
    </form>
  );
}
