'use client';

import { useEffect, useState } from 'react';
import { Search, Filter, CalendarDays, ChevronDown } from 'lucide-react';
import { apiGetBookings, apiUpdateBooking } from '../../lib/api';
import LoadingSpinner from '../ui/LoadingSpinner';

const STATUS_COLORS = { pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20', confirmed: 'text-blue-400 bg-blue-400/10 border-blue-400/20', checked_in: 'text-green-400 bg-green-400/10 border-green-400/20', checked_out: 'text-gray-400 bg-gray-400/10 border-gray-400/20', cancelled: 'text-red-400 bg-red-400/10 border-red-400/20' };
const NEXT_STATUS = { pending: 'confirmed', confirmed: 'checked_in', checked_in: 'checked_out' };

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [updating, setUpdating] = useState(null);

  const load = async () => { const data = await apiGetBookings(); setBookings(Array.isArray(data) ? data : []); setLoading(false); };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => { setUpdating(id); await apiUpdateBooking(id, { status }); setUpdating(null); load(); };
  const cancelBooking = async (id) => { setUpdating(id); await apiUpdateBooking(id, { status: 'cancelled' }); setUpdating(null); load(); };
  const fmt = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p);

  const filtered = bookings.filter(b => {
    const matchSearch = !search || b.guest_name?.toLowerCase().includes(search.toLowerCase()) || b.guest_email?.toLowerCase().includes(search.toLowerCase()) || b.id?.includes(search);
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Booking Management</h2>
        <div className="text-[#A89F8C] text-sm font-sans-hotel">{filtered.length} bookings</div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" /><input className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm font-sans-hotel" placeholder="Search by guest name, email or ID..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="relative"><Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" /><ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666]" /><select className="pl-9 pr-8 py-2.5 rounded-lg text-sm font-sans-hotel appearance-none" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option value="all">All Status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="checked_in">Checked In</option><option value="checked_out">Checked Out</option><option value="cancelled">Cancelled</option></select></div>
      </div>
      {loading ? (<div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>) : filtered.length === 0 ? (<div className="text-center py-20 text-[#666] font-sans-hotel"><CalendarDays size={48} className="mx-auto mb-4 text-gold/20" /><p>No bookings found</p></div>) : (
        <div className="space-y-3">
          {filtered.map(booking => (
            <div key={booking.id} className="bg-dark-3 rounded-2xl p-5 border border-white/5 hover:border-gold/10 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-sans-hotel font-medium ${STATUS_COLORS[booking.status]}`}>{booking.status?.replace('_', ' ').toUpperCase()}</span>
                    <span className="text-[#444] text-xs font-sans-hotel">#{booking.id?.slice(0, 8)}</span>
                  </div>
                  <h3 className="text-white font-semibold font-sans-hotel">{booking.guest_name}</h3>
                  <p className="text-[#A89F8C] text-sm font-sans-hotel">{booking.guest_email}</p>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div><div className="text-[#666] text-xs font-sans-hotel">Room</div><div className="text-white text-sm font-sans-hotel">{booking.room_type_name} #{booking.room_number}</div></div>
                    <div><div className="text-[#666] text-xs font-sans-hotel">Check-in</div><div className="text-white text-sm font-sans-hotel">{new Date(booking.check_in).toLocaleDateString('en-IN')}</div></div>
                    <div><div className="text-[#666] text-xs font-sans-hotel">Check-out</div><div className="text-white text-sm font-sans-hotel">{new Date(booking.check_out).toLocaleDateString('en-IN')}</div></div>
                    <div><div className="text-[#666] text-xs font-sans-hotel">Total</div><div className="text-gold font-bold font-display">{fmt(booking.total_price)}</div></div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 min-w-[140px]">
                  {NEXT_STATUS[booking.status] && (<button onClick={() => updateStatus(booking.id, NEXT_STATUS[booking.status])} disabled={updating === booking.id} className="btn-gold py-2 px-4 rounded-lg text-xs disabled:opacity-50">{updating === booking.id ? 'Updating...' : `Mark ${NEXT_STATUS[booking.status]?.replace('_', ' ')}`}</button>)}
                  {booking.status !== 'cancelled' && booking.status !== 'checked_out' && (<button onClick={() => cancelBooking(booking.id)} disabled={updating === booking.id} className="py-2 px-4 rounded-lg text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50 font-sans-hotel">Cancel</button>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
