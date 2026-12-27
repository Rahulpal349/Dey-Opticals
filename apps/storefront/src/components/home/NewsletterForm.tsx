"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';

export const NewsletterForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubscribedMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed');
      setSubscribedMsg(data.message);
      setEmail('');
      toast.success('Subscribed to Dey Opticals updates');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          aria-label="Email address for 10% off updates"
          className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
        />
        <Button
          type="submit"
          size="md"
          disabled={loading}
          className="rounded-xl whitespace-nowrap font-semibold"
        >
          {loading ? 'Subscribing...' : 'Get 10% Off'}
        </Button>
      </form>
      {subscribedMsg && (
        <p className="text-xs text-green-700 font-medium mt-2.5">{subscribedMsg}</p>
      )}
    </div>
  );
};
