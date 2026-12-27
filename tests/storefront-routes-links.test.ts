import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';

function walkFiles(dir: string, exts = ['.ts', '.tsx']): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

describe('Route, Link & Client Secret Integrity', () => {
  const root = path.resolve(__dirname, '..');
  const storefrontApp = path.join(root, 'apps', 'storefront', 'src', 'app');

  it('has page files for every static internal navigation route', () => {
    const requiredRoutes = [
      '',
      'products',
      'about',
      'contact',
      'faq',
      'home-eye-test',
      'shipping-policy',
      'return-policy',
      'privacy-policy',
      'terms',
      'login',
      'signup',
      'forgot-password',
      'reset-password',
      'profile',
      'orders',
      'wishlist',
      'cart',
      'checkout',
    ];

    for (const route of requiredRoutes) {
      const pagePath = path.join(storefrontApp, route, 'page.tsx');
      expect(fs.existsSync(pagePath), `Missing page: ${pagePath}`).toBe(true);
    }
  });

  it('contains zero placeholder href="#" dead links or exposed server secrets in client code', () => {
    const sourceFiles = [
      ...walkFiles(path.join(root, 'apps', 'storefront', 'src')),
      ...walkFiles(path.join(root, 'apps', 'admin', 'src')),
    ];

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `Found placeholder href="#" in ${file}`).not.toMatch(
        /href=["']#["']/
      );

      const isClientComponent =
        content.includes('"use client"') || content.includes("'use client'");
      if (isClientComponent) {
        expect(content, `Server secret referenced in client file ${file}`).not.toContain(
          'SUPABASE_SECRET_KEY'
        );
        expect(content, `Payment secret referenced in client file ${file}`).not.toContain(
          'RAZORPAY_KEY_SECRET'
        );
      }
    }
  });
});
