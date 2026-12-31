import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { User, Mail, Lock, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { getApiErrorMessage } from '../utils/formatters';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordValue = watch('password');

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        address: values.address,
      });
      toast.success('Account created! Welcome to CivicPulse.');
      navigate('/citizen', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between bg-navy-900 p-12 text-white lg:col-span-5 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #2563eb 0%, transparent 50%)' }}
        />
        <div className="relative">
          <Link to="/">
            <BrandLogo dark />
          </Link>
        </div>
        <div className="relative space-y-4">
          <h2 className="text-3xl font-bold leading-tight">
            Participate in building a cleaner, safer, smarter city.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Register as a citizen to report civic issues, upload photo evidence, request municipal services, and receive real-time resolution updates.
          </p>
        </div>
        <p className="relative text-xs text-slate-400">Free access for all city residents.</p>
      </div>

      <div className="flex flex-col items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900">Citizen Registration</h1>
            <p className="mt-1.5 text-sm text-slate-500">Create your personal Smart City portal account.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label-text" htmlFor="fullName">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="fullName"
                    placeholder="e.g. Arjun Mehta"
                    className="input-field pl-10"
                    {...register('fullName', {
                      required: 'Full name is required',
                      minLength: { value: 2, message: 'At least 2 characters required' },
                    })}
                  />
                </div>
                {errors.fullName && <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="label-text" htmlFor="email">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="input-field pl-10"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                    })}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text" htmlFor="phone">Phone Number</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="phone"
                      placeholder="+1-555-0123"
                      className="input-field pl-10"
                      {...register('phone')}
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text" htmlFor="address">Address / Sector</label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="address"
                      placeholder="42 Oakridge Ave"
                      className="input-field pl-10"
                      {...register('address')}
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text" htmlFor="password">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      type="password"
                      placeholder="Min 6 characters"
                      className="input-field pl-10"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'At least 6 characters' },
                      })}
                    />
                  </div>
                  {errors.password && <p className="mt-1 text-xs font-medium text-rose-600">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="label-text" htmlFor="confirmPassword">Confirm Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="confirmPassword"
                      type="password"
                      placeholder="Re-enter password"
                      className="input-field pl-10"
                      {...register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: (val) => val === passwordValue || 'Passwords do not match',
                      })}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? 'Creating account...' : 'Create Citizen Account'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
