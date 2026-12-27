import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';

describe('Customer Auth SQL & Route Integrity', () => {
  it('provides standalone supabase/customer_auth.sql with hardened RLS and triggers', () => {
    const sqlPath = path.resolve(__dirname, '../supabase/customer_auth.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    expect(sql).toContain('create table if not exists public.profiles');
    expect(sql).toContain('create table if not exists public.addresses');
    expect(sql).toContain('on auth.users');
    expect(sql).toContain('handle_new_user');
    expect(sql).toContain('prevent_profile_role_change');
    expect(sql).toContain('alter table public.profiles enable row level security');
    expect(sql).toContain('alter table public.addresses enable row level security');
    expect(sql).toContain('Users can insert their own profile');
    expect(sql).not.toContain('auth.role()');
    expect(sql).toContain("set search_path = ''");
    expect(sql).toContain('grant select, insert, update on public.profiles to authenticated');
  });

  it('implements signup duplicate protection, email verification handling, and resend confirmation route', () => {
    const signupRoute = fs.readFileSync(
      path.resolve(__dirname, '../apps/storefront/src/app/api/auth/signup/route.ts'),
      'utf8'
    );
    const loginRoute = fs.readFileSync(
      path.resolve(__dirname, '../apps/storefront/src/app/api/auth/login/route.ts'),
      'utf8'
    );
    const resendRoute = fs.readFileSync(
      path.resolve(
        __dirname,
        '../apps/storefront/src/app/api/auth/resend-confirmation/route.ts'
      ),
      'utf8'
    );
    const callbackRoute = fs.readFileSync(
      path.resolve(__dirname, '../apps/storefront/src/app/auth/callback/route.ts'),
      'utf8'
    );

    expect(signupRoute).toContain('identities');
    expect(signupRoute).toContain('409');
    expect(loginRoute).toContain('email_not_confirmed');
    expect(loginRoute).toContain('403');
    expect(resendRoute).toContain('auth.resend');
    expect(callbackRoute).toContain('exchangeCodeForSession');
    expect(callbackRoute).toContain('verifyOtp');
  });
});
