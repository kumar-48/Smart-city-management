import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, Users, Wrench } from 'lucide-react';
import { useAuth, getHomeRouteForRole } from '../context/AuthContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { getApiErrorMessage } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@smartcity.gov', password: 'Password', icon: ShieldCheck, value: 'Admin@123' },
  { label: 'Officer', email: 'officer.water@smartcity.gov', password: 'Password', icon: Wrench, value: 'Officer@123' },
  { label: 'Citizen', email: 'citizen@smartcity.gov', password: 'Password', icon: Users, value: 'Citizen@123' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName}!`);
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setValue('email', acc.email, { shouldValidate: true });
    setValue('password', acc.value, { shouldValidate: true });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between bg-navy-900 p-12 text-white lg:col-span-5 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #2563eb 0%, transparent 50%)' }}
        />
        <div className="relative">
          <Link to="/">
            <BrandLogo dark />
          </Link>
        </div>
        <div className="relative space-y-4">
          <h2 className="text-3xl font-bold leading-tight">
            One platform to manage complaints, services, and city operations.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Secure JWT-authenticated portal connecting citizens, municipal officers, and city administrators in real time.
          </p>
        </div>
        <p className="relative text-xs text-slate-400">
          CivicPulse Smart City OS · Java 21 · Spring Boot · MySQL · React
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-col items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900">Sign in to CivicPulse</h1>
            <p className="mt-1.5 text-sm text-slate-500">Enter your credentials to access your role dashboard.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label-text" htmlFor="email">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="you@smartcity.gov"
                    className="input-field pl-10"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                    })}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label-text" htmlFor="password">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="input-field pl-10 pr-10"
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs font-medium text-rose-600">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? 'Signing in...' : 'Sign In'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* Quick demo role selectors */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quick-Fill Demo Accounts
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  return (
                    <button
                      key={acc.label}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Icon className="h-4 w-4" />
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              New citizen?{' '}
              <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
