"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { User as UserIcon, MapPin, Package, Heart, LogOut, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, wishlist } = useStore();
  const [activeTab, setActiveTab] = useState<'details' | 'addresses' | 'orders'>('details');
  const [mounted, setMounted] = useState(false);
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    setMounted(true);
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
          setPhone(data.user.phone || '');
        } else {
          setUser(null);
          router.push('/login');
        }
      })
      .catch(() => {
        router.push('/login');
      });
  }, [setUser, router]);

  useEffect(() => {
    if (user?.phone !== undefined) {
      setPhone(user.phone || '');
    }
  }, [user]);

  if (!mounted || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        Loading account...
      </div>
    );
  }

  const handleUpdateDetails = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update profile';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddress),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save address');
      setUser({
        ...user,
        addresses: [data.address, ...(user.addresses ?? [])],
      });
      setNewAddress({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
      setShowAddressForm(false);
      toast.success('Address saved');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      const res = await fetch(`/api/addresses?id=${encodeURIComponent(addressId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete address');
      setUser({
        ...user,
        addresses: (user.addresses ?? []).filter((a) => a.id !== addressId),
      });
      toast.success('Address removed');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove address');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-12 min-h-[70vh]">
      <div className="flex flex-col md:flex-row gap-6 md:gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 shrink-0">
          <div className="liquid-glass rounded-3xl p-5 mb-4 flex md:block items-center gap-4">
            <div className="w-14 h-14 md:w-16 md:h-16 bg-primary text-white rounded-full flex items-center justify-center text-xl md:text-2xl font-bold md:mb-4 shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="font-bold font-heading text-lg text-primary truncate">
                {user.name}
              </h2>
              <p className="text-gray-500 text-xs sm:text-sm truncate">{user.email}</p>
            </div>
          </div>

          <nav className="grid grid-cols-2 md:flex md:flex-col gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'details'
                  ? 'bg-primary text-white shadow-sm'
                  : 'liquid-glass text-gray-700 hover:bg-white'
              }`}
            >
              <UserIcon className="w-4 h-4 shrink-0" /> My Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'addresses'
                  ? 'bg-primary text-white shadow-sm'
                  : 'liquid-glass text-gray-700 hover:bg-white'
              }`}
            >
              <MapPin className="w-4 h-4 shrink-0" /> Addresses
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-primary text-white shadow-sm'
                  : 'liquid-glass text-gray-700 hover:bg-white'
              }`}
            >
              <Package className="w-4 h-4 shrink-0" /> Orders
            </button>
            <Link
              href="/wishlist"
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold liquid-glass text-gray-700 hover:bg-white transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 shrink-0" /> Wishlist
              </span>
              {wishlist.length > 0 && (
                <span className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="col-span-2 md:col-span-1 flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-red-600 bg-red-50/80 hover:bg-red-100 transition-colors md:mt-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <div className="liquid-glass rounded-3xl p-5 sm:p-8 min-h-full">
            {activeTab === 'details' && (
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-heading text-primary mb-5">
                  My Details
                </h3>
                <div className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={user.name}
                      className="w-full border border-white rounded-xl px-3.5 py-2.5 bg-white/60 text-sm"
                      readOnly
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={user.email}
                      className="w-full border border-white rounded-xl px-3.5 py-2.5 bg-white/60 text-sm"
                      readOnly
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Add 10-digit phone number"
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 bg-white/90 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <Button className="mt-2 rounded-xl" onClick={handleUpdateDetails} disabled={saving}>
                    {saving ? 'Updating...' : 'Update Details'}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <div className="flex justify-between items-center mb-5 gap-3">
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-primary">
                    Saved Addresses
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddressForm((prev) => !prev)}
                    className="gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    {showAddressForm ? 'Cancel' : 'Add New'}
                  </Button>
                </div>

                {showAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="bg-white/80 border border-white rounded-2xl p-4 sm:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      type="text"
                      placeholder="Full Name"
                      value={newAddress.name}
                      onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white"
                    />
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit Phone"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Street Address"
                      value={newAddress.address}
                      onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white sm:col-span-2"
                    />
                    <input
                      required
                      type="text"
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white"
                    />
                    <input
                      required
                      type="text"
                      placeholder="State"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white"
                    />
                    <input
                      required
                      type="text"
                      maxLength={6}
                      placeholder="6-digit Pincode"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                      className="border rounded-xl px-3 py-2 text-sm bg-white"
                    />
                    <Button type="submit" disabled={savingAddress} className="rounded-xl">
                      {savingAddress ? 'Saving...' : 'Save Address'}
                    </Button>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user.addresses && user.addresses.length > 0 ? (
                    user.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="bg-white/75 border border-white rounded-2xl p-4 space-y-1 text-sm relative"
                      >
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                          aria-label="Delete address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <p className="font-semibold text-gray-900 pr-7">{addr.name}</p>
                        <p className="text-gray-600">{addr.address}</p>
                        <p className="text-gray-600">
                          {addr.city}, {addr.state} {addr.pincode}
                        </p>
                        <p className="text-gray-500">Ph: {addr.phone}</p>
                      </div>
                    ))
                  ) : (
                    <div className="border border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center text-center text-gray-500 bg-white/40 sm:col-span-2">
                      <MapPin className="w-8 h-8 mb-2 opacity-50" />
                      <p className="font-medium text-sm">No saved addresses yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <div className="flex justify-between items-center mb-5">
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-primary">
                    Order History
                  </h3>
                  <Link href="/orders">
                    <Button variant="outline" size="sm">
                      View All Orders
                    </Button>
                  </Link>
                </div>
                <div className="text-center py-10 bg-white/50 rounded-2xl border border-dashed border-gray-300">
                  <Package className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-600 font-medium mb-4">
                    View tracking updates and details for all your orders.
                  </p>
                  <Link href="/orders">
                    <Button size="sm" className="rounded-full px-6">
                      Open Order History
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
