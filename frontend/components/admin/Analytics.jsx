'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, CalendarDays, BedDouble } from 'lucide-react';
import { apiGetAnalytics } from '../../lib/api';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { apiGetAnalytics().then(d => { setData(d); setLoading(false); }); }, []);

  const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!data) return null;

  const totalBookings = data.total_bookings || 0;
  const statusDist = data.booking_by_status || {};
  const roomByType = data.room_by_type || {};
  const recentBookings = data.recent_bookings || [];

  return (
    <div>
      <h2 className="text-2xl font-display text-white mb-6">Analytics & Reports</h2>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Revenue', value: fmt(data.total_revenue || 0), icon: DollarSign, color: 'text-green-400' },
          { label: 'Monthly Revenue', value: fmt(data.monthly_revenue || 0), icon: TrendingUp, color: 'text-blue-400' },
          { label: 'Avg. Booking Value', value: fmt(data.total_bookings ? (data.total_revenue || 0) / data.total_bookings : 0), icon: CalendarDays, color: 'text-gold' },
          { label: 'Total Bookings', value: totalBookings, icon: BedDouble, color: 'text-orange-400' },
        ].map(stat => (
          <div key={stat.label} className="bg-dark-3 rounded-2xl p-5 border border-white/5">
            <div className="flex items-start justify-between mb-2"><p className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider">{stat.label}</p><stat.icon size={18} className={stat.color} /></div>
            <p className="text-white text-2xl font-bold font-display">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-dark-3 rounded-2xl p-6 border border-white/5">
          <h3 className="text-white font-semibold font-sans-hotel mb-5">Booking Status Distribution</h3>
          <div className="space-y-3">
            {Object.entries(statusDist).map(([status, count]) => {
              const pct = totalBookings ? Math.round((count / totalBookings) * 100) : 0;
              const colors = { pending: 'bg-yellow-400', confirmed: 'bg-blue-400', checked_in: 'bg-green-400', checked_out: 'bg-gray-400', cancelled: 'bg-red-400' };
              return (
                <div key={status}><div className="flex justify-between text-sm font-sans-hotel mb-1"><span className="text-[#A89F8C] capitalize">{status.replace('_', ' ')}</span><span className="text-white">{count} ({pct}%)</span></div><div className="h-2 bg-white/5 rounded-full overflow-hidden"><div className={`h-full ${colors[status] || 'bg-gold'} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} /></div></div>
              );
            })}
          </div>
        </div>
        <div className="bg-dark-3 rounded-2xl p-6 border border-white/5">
          <h3 className="text-white font-semibold font-sans-hotel mb-5">Room Type Distribution</h3>
          <div className="space-y-3">
            {Object.entries(roomByType).map(([type, count]) => (
              <div key={type}><div className="flex justify-between text-sm font-sans-hotel mb-1"><span className="text-[#A89F8C] capitalize">{type}</span><span className="text-white">{count} rooms</span></div><div className="h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full gold-gradient rounded-full" style={{ width: `${(data.total_rooms ? (count / data.total_rooms) * 100 : 0)}%` }} /></div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-dark-3 rounded-2xl p-6 border border-white/5">
        <h3 className="text-white font-semibold font-sans-hotel mb-5">Recent Bookings</h3>
        <div className="overflow-x-auto">
          <table className="w-full"><thead><tr className="border-b border-white/5">{['Guest', 'Check-in', 'Check-out', 'Amount', 'Status'].map(h => (<th key={h} className="text-left text-xs text-[#666] font-sans-hotel uppercase tracking-wider pb-3 pr-4">{h}</th>))}</tr></thead>
          <tbody>{recentBookings.map(b => (<tr key={b.id} className="border-b border-white/5 last:border-0"><td className="py-3 pr-4 text-white font-sans-hotel text-sm">{b.guest_name}</td><td className="py-3 pr-4 text-[#A89F8C] font-sans-hotel text-sm">{new Date(b.check_in).toLocaleDateString('en-IN')}</td><td className="py-3 pr-4 text-[#A89F8C] font-sans-hotel text-sm">{new Date(b.check_out).toLocaleDateString('en-IN')}</td><td className="py-3 pr-4 text-gold font-bold font-display text-sm">{fmt(b.total_price)}</td><td className="py-3"><span className="text-xs px-2 py-1 rounded-full bg-gold/10 text-gold border border-gold/20 font-sans-hotel">{b.status}</span></td></tr>))}</tbody></table>
        </div>
      </div>
    </div>
  );
}
