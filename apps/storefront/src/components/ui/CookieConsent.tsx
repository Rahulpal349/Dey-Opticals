'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from './Button';

export const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent_given');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'declined') => {
    localStorage.setItem('cookie_consent_given', choice);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 left-3 right-3 rounded-2xl md:rounded-none md:bottom-0 md:left-0 md:right-0 liquid-glass-strong p-4 md:p-5 z-40">
      <div className="container mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-4">
        <div className="flex-1 text-xs sm:text-sm text-primary">
          We use cookies to improve your experience and keep your session secure. See our{' '}
          <Link href="/privacy-policy" className="text-signature font-semibold underline hover:text-signature/80">
            Privacy Policy
          </Link>
          .
        </div>
        <div className="flex gap-2.5 shrink-0 w-full md:w-auto justify-end">
          <Button size="sm" variant="secondary" onClick={() => handleChoice('declined')}>
            Decline
          </Button>
          <Button size="sm" onClick={() => handleChoice('accepted')}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};
