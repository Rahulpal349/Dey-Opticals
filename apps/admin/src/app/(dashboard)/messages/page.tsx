"use client";

import React, { useEffect, useState } from 'react';
import { Mail, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import type { MessageDTO } from '@/shared/types/database';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/messages')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load messages');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setMessages(data);
      })
      .catch(() => toast.error('Failed to fetch messages'))
      .finally(() => setLoading(false));
  }, []);

  const toggleRead = async (msg: MessageDTO) => {
    try {
      const res = await fetch('/api/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: msg.id, isRead: !msg.isRead }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      setMessages(
        messages.map((m) =>
          m.id === msg.id ? { ...m, isRead: !msg.isRead } : m
        )
      );
      toast.success(msg.isRead ? 'Marked unread' : 'Marked as read');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update message');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-heading text-slate-800">
        Customer Messages
      </h1>

      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl border p-12 text-center text-gray-500">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center text-gray-500">
            No customer messages yet.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-white rounded-xl border p-5 shadow-sm flex flex-col sm:flex-row justify-between gap-4 ${
                msg.isRead ? 'opacity-75' : 'border-l-4 border-l-primary'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-semibold text-slate-900">{msg.name}</span>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5" /> {msg.email}
                  </a>
                  <span className="text-xs text-gray-400">
                    {new Date(msg.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleRead(msg)}
                className={`shrink-0 h-9 px-3 rounded-lg text-xs font-semibold border flex items-center gap-1.5 self-start ${
                  msg.isRead
                    ? 'bg-gray-50 text-gray-600'
                    : 'bg-primary text-white border-primary'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {msg.isRead ? 'Read' : 'Mark Read'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
