'use client';

import { useState } from 'react';
import { Calendar, Users, MessageSquare, CreditCard } from 'lucide-react';
import { apiGetRooms, apiCreateBooking, apiCreateRazorpayOrder } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function BookingForm({ roomType, onSuccess, onLoginRequired }) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    check_in: '', check_out: '', adults: 1, children: 0, special_requests: '',
    guest_name: profile?.full_name || '',
    guest_email: profile?.email || '',
    guest_phone: profile?.phone || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nights = form.check_in && form.check_out
    ? Math.max(0, Math.ceil((new Date(form.check_out) - new Date(form.check_in)) / 86400000))
    : 0;
  const total = nights * parseFloat(roomType.base_price);
  const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  const today = new Date().toISOString().split('T')[0];

  const handleBook = async () => {
    if (!user) { onLoginRequired(); return; }
    if (!form.check_in || !form.check_out || nights < 1) { setError('Please select valid dates.'); return; }
    if (!form.guest_name || !form.guest_email) { setError('Please fill in all required fields.'); return; }
    setError(''); setLoading(true);

    try {
      // Find an available physical room of this type
      const available = await apiGetRooms({ room_type_id: roomType.id, status: 'available' });
      if (!available.length) {
        setError('No rooms available for this category right now. Please contact us directly.');
        setLoading(false); return;
      }
      const room = available[0];

      const bookingRes = await apiCreateBooking({
        room_id: room.id,
        guest_name: form.guest_name,
        guest_email: form.guest_email,
        guest_phone: form.guest_phone,
        check_in: form.check_in,
        check_out: form.check_out,
        adults: form.adults,
        children: form.children,
        total_amount: total,
        special_requests: form.special_requests,
        status: 'pending',
      });
      if (!bookingRes.ok) throw new Error('Failed to create booking');

      const booking = bookingRes.data;
      const orderData = await apiCreateRazorpayOrder({
        amount: total,
        currency: 'INR',
        receipt: `booking_${booking.id?.slice(0, 8)}`,
        notes: { booking_id: booking.id, room_name: roomType.name, guest_name: form.guest_name },
      });
      if (orderData.error) throw new Error(orderData.error);

      onSuccess(booking.id, null, total, orderData.order_id, orderData.key_id);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-sans-hotel">{error}</div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Calendar size={12} /> Check-in *</label>
          <input type="date" min={today} className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
            value={form.check_in} onChange={e => setForm({ ...form, check_in: e.target.value, check_out: '' })} />
        </div>
        <div>
          <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Calendar size={12} /> Check-out *</label>
          <input type="date" min={form.check_in || today} className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
            value={form.check_out} onChange={e => setForm({ ...form, check_out: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Users size={12} /> Adults *</label>
          <select className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
            value={form.adults} onChange={e => setForm({ ...form, adults: parseInt(e.target.value) })}>
            {Array.from({ length: roomType.capacity }, (_, i) => i + 1).map(n => (
              <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1.5">Children</label>
          <select className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
            value={form.children} onChange={e => setForm({ ...form, children: parseInt(e.target.value) })}>
            {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Child' : 'Children'}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1.5">Guest Name *</label>
        <input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
          value={form.guest_name} onChange={e => setForm({ ...form, guest_name: e.target.value })} placeholder="Full name" />
      </div>
      <div>
        <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1.5">Email *</label>
        <input type="email" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
          value={form.guest_email} onChange={e => setForm({ ...form, guest_email: e.target.value })} placeholder="your@email.com" />
      </div>
      <div>
        <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1.5">Phone</label>
        <input type="tel" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
          value={form.guest_phone} onChange={e => setForm({ ...form, guest_phone: e.target.value })} placeholder="+91 98765 43210" />
      </div>
      <div>
        <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><MessageSquare size={12} /> Special Requests</label>
        <textarea rows={3} className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel resize-none"
          value={form.special_requests} onChange={e => setForm({ ...form, special_requests: e.target.value })}
          placeholder="Any special requests..." />
      </div>

      {nights > 0 && (
        <div className="glass rounded-xl p-4 space-y-2">
          <div className="flex justify-between text-sm font-sans-hotel">
            <span className="text-[#A89F8C]">{fmt(roomType.base_price)} × {nights} night{nights > 1 ? 's' : ''}</span>
            <span className="text-white">{fmt(total)}</span>
          </div>
          <div className="flex justify-between text-sm font-sans-hotel">
            <span className="text-[#A89F8C]">Taxes & Fees</span>
            <span className="text-white">Included</span>
          </div>
          <div className="border-t border-white/10 pt-2 flex justify-between">
            <span className="text-white font-semibold font-sans-hotel">Total</span>
            <span className="text-gold font-bold text-lg font-display">{fmt(total)}</span>
          </div>
        </div>
      )}

      <button
        onClick={handleBook}
        disabled={loading || !form.check_in || !form.check_out || nights < 1}
        className="w-full btn-gold py-4 rounded-xl flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
        <CreditCard size={16} />
        {loading ? 'Finding available room...' : user ? 'Proceed to Payment' : 'Sign In to Book'}
      </button>
    </div>
  );
}
