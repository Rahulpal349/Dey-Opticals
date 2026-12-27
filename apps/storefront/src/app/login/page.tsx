"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, MailCheck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { useStore } from '@/store/useStore';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams?.get('redirect') || '/profile';
  const redirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/profile';
  const callbackError = searchParams?.get('error') === 'auth_callback_failed';
  const { setUser } = useStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState(
    callbackError
      ? 'Your verification link expired or could not be confirmed. Sign in or request a new link.'
      : ''
  );
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    setNeedsVerification(false);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data?.code === 'email_not_confirmed') {
          setNeedsVerification(true);
        }
        throw new Error(data.error || 'Login failed');
      }

      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.authenticated) {
          setUser(meData.user);
        }
      }

      toast.success('Signed in successfully');
      router.push(redirect);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!formData.email.trim()) {
      setError('Enter your email address above first.');
      return;
    }
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, redirect }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not resend email');
      setInfo(data.message);
      setError('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not resend email');
    } finally {
      setResending(false);
    }
  };

  const signupHref =
    redirect !== '/profile'
      ? `/signup?redirect=${encodeURIComponent(redirect)}`
      : '/signup';

  return (
    <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-14 flex justify-center min-h-[70vh]">
      <div className="w-full max-w-md liquid-glass rounded-3xl p-5 sm:p-8 h-fit border border-gold/30">
        {/* Top Auth Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-ivory border border-gold/25 mb-6">
          <span className="py-2 rounded-full bg-primary text-white text-xs sm:text-sm font-semibold text-center shadow-xs">
            Sign In
          </span>
          <Link
            href={signupHref}
            className="py-2 rounded-full text-primary hover:text-signature text-xs sm:text-sm font-semibold text-center transition-colors"
          >
            Create Account
          </Link>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold font-heading mb-1.5 text-center text-primary">
          Welcome Back
        </h1>
        <p className="text-xs sm:text-sm text-muted mb-6 text-center">
          Sign in to your <BrandWordmark /> account
        </p>

        {error && (
          <div className="bg-signature/10 text-signature p-3.5 rounded-2xl text-xs sm:text-sm mb-5 border border-signature/25 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {needsVerification && (
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResendConfirmation()}
                className="text-xs font-bold underline hover:text-primary transition-colors"
              >
                {resending ? 'Sending link...' : 'Resend confirmation email'}
              </button>
            )}
          </div>
        )}

        {info && (
          <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-2xl text-xs sm:text-sm mb-5 border border-emerald-200 flex items-start gap-2">
            <MailCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="text-xs sm:text-sm font-semibold text-primary">
              Email Address
            </label>
            <input
              id="login-email"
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
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs sm:text-sm font-semibold text-primary">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-signature hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                required
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full h-11 bg-white/90 border border-gold/35 rounded-xl pl-3.5 pr-11 text-sm text-primary focus:ring-2 focus:ring-signature/20 focus:border-signature outline-none transition-all"
                placeholder="••••••••"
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

          <Button
            type="submit"
            size="lg"
            className="w-full h-11 rounded-xl font-semibold mt-2"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs sm:text-sm text-muted">
          New to <BrandWordmark />?{' '}
          <Link href={signupHref} className="text-signature font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 flex justify-center min-h-[70vh] text-muted text-sm">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
