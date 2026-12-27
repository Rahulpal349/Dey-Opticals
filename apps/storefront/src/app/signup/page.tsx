"use client";

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, MailCheck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { useStore } from '@/store/useStore';

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams?.get('redirect') || '/profile';
  const redirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/profile';
  const { setUser } = useStore();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [signedUpEmail, setSignedUpEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoMessage('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          redirect,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      if (data.needsEmailConfirmation) {
        setSignedUpEmail(data.email || formData.email.trim());
        setInfoMessage(
          data.message ||
            'Account created! Please check your email to confirm your account before signing in.'
        );
        return;
      }

      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.authenticated) {
          setUser(meData.user);
          toast.success('Welcome to Dey Opticals!');
          router.push(redirect);
          router.refresh();
          return;
        }
      }

      router.push(
        redirect !== '/profile'
          ? `/login?redirect=${encodeURIComponent(redirect)}`
          : '/login'
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    const email = signedUpEmail || formData.email.trim();
    if (!email) return;
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, redirect }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not resend email');
      toast.success('Confirmation link re-sent');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Could not resend email');
    } finally {
      setResending(false);
    }
  };

  const loginHref =
    redirect !== '/profile'
      ? `/login?redirect=${encodeURIComponent(redirect)}`
      : '/login';

  return (
    <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-14 flex justify-center min-h-[70vh]">
      <div className="w-full max-w-md liquid-glass rounded-3xl p-5 sm:p-8 h-fit border border-gold/30">
        {/* Top Auth Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-ivory border border-gold/25 mb-6">
          <Link
            href={loginHref}
            className="py-2 rounded-full text-primary hover:text-signature text-xs sm:text-sm font-semibold text-center transition-colors"
          >
            Sign In
          </Link>
          <span className="py-2 rounded-full bg-primary text-white text-xs sm:text-sm font-semibold text-center shadow-xs">
            Create Account
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold font-heading mb-1.5 text-center text-primary">
          Create Account
        </h1>
        <p className="text-xs sm:text-sm text-muted mb-6 text-center">
          Join <BrandWordmark /> for order tracking &amp; faster checkout
        </p>

        {error && (
          <div className="bg-signature/10 text-signature p-3.5 rounded-2xl text-xs sm:text-sm mb-5 border border-signature/25 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-2xl text-xs sm:text-sm mb-5 border border-emerald-200 space-y-2">
            <div className="flex items-start gap-2">
              <MailCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResendConfirmation()}
                className="text-xs font-bold underline hover:text-primary transition-colors"
              >
                {resending ? 'Sending link...' : 'Resend verification email'}
              </button>
              <Link
                href={loginHref}
                className="text-xs font-bold text-primary underline"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="signup-name" className="text-xs sm:text-sm font-semibold text-primary">
              Full Name
            </label>
            <input
              id="signup-name"
              required
              type="text"
              name="name"
              autoComplete="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl px-3.5 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
              placeholder="Rahul Dey"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="text-xs sm:text-sm font-semibold text-primary">
              Email Address
            </label>
            <input
              id="signup-email"
              required
              type="email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl px-3.5 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-phone" className="text-xs sm:text-sm font-semibold text-primary">
              Phone Number (optional)
            </label>
            <input
              id="signup-phone"
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={10}
              value={formData.phone}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                })
              }
              className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl px-3.5 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
              placeholder="10-digit mobile number"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="text-xs sm:text-sm font-semibold text-primary">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                required
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl pl-3.5 pr-11 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
                placeholder="At least 8 characters"
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-primary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-confirm" className="text-xs sm:text-sm font-semibold text-primary">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              required
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl px-3.5 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
              placeholder="Re-enter password"
              minLength={8}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full h-11 rounded-xl font-semibold mt-2"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs sm:text-sm text-muted">
          Already have an account?{' '}
          <Link href={loginHref} className="text-signature font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 flex justify-center min-h-[70vh] text-muted text-sm">
          Loading sign up...
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
