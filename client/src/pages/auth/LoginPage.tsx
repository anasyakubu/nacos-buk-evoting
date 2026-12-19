import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/store/AuthContext';
import { useToast } from '@/store/ToastContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AuthShell } from '@/components/AuthShell';

const schema = z.object({
  identifier: z.string().min(3, 'Enter your registration number or email'),
  password: z.string().min(1, 'Enter your password'),
});
type Form = z.infer<typeof schema>;

export function LoginPage() {
  const [show, setShow] = useState(false);
  const { loginStudent } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Form) => {
    try {
      await loginStudent(values.identifier, values.password);
      toast.success('Signed in');
      navigate(location.state?.from || '/elections');
    } catch (err) {
      const message =
        err instanceof ApiError && err.status === 401
          ? 'Incorrect registration number/email or password.'
          : err instanceof ApiError
            ? err.message
            : 'Sign in failed. Please try again.';
      setError('password', { message });
    }
  };

  return (
    <AuthShell
      title="Voter sign in"
      intro="Use the registration number or email you registered with."
      panelTitle="Your ballot is waiting"
      panelPoints={[
        'Open elections show a ballot with every office and candidate.',
        'Review your choices before you submit. Submitting is final.',
        'Keep the receipt code you get afterwards.',
      ]}
      footer={
        <>
          Not registered yet?{' '}
          <Link to="/register" className="font-semibold text-charcoal-900 underline-offset-4 hover:underline">
            Register to vote
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-3xl border border-charcoal-200 bg-white p-6 sm:p-7">
        <div>
          <label htmlFor="identifier" className="label">
            Registration number or email
          </label>
          <input
            id="identifier"
            className="input"
            placeholder="CST/22/IFT/00785 or you@example.com"
            autoComplete="username"
            aria-invalid={!!errors.identifier}
            {...register('identifier')}
          />
          {errors.identifier && <p className="field-error">{errors.identifier.message}</p>}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="label mb-0">
              Password
            </label>
            <Link to="/login" className="text-xs font-medium text-green-700 hover:text-green-800">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              className="input pr-10"
              autoComplete="current-password"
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

        <button type="submit" className="btn-primary mt-6 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <LoadingSpinner size={18} className="text-white" />
          ) : (
            <>
              <LogIn size={18} /> Sign in
            </>
          )}
        </button>
      </form>

    </AuthShell>
  );
}
