'use client';

import { useEffect, useState } from 'react';
import { BedDouble, CalendarDays, DollarSign, Users, TrendingUp, Clock } from 'lucide-react';
import { apiGetAnalytics } from '../../lib/api';

export default function AdminStats() {
  const [stats, setStats] = useState({ total_rooms: 0, available_rooms: 0, total_bookings: 0, total_revenue: 0, total_managers: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGetAnalytics().then(data => { if (data && !data.error) setStats(data); setLoading(false); });
  }, []);

  const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  const pendingBookings = stats.booking_by_status?.pending || 0;
  const occupancyRate = stats.total_rooms ? Math.round(((stats.total_rooms - stats.available_rooms) / stats.total_rooms) * 100) : 0;

  const cards = [
    { title: 'Total Rooms', value: stats.total_rooms, sub: `${stats.available_rooms} available`, icon: BedDouble, color: 'from-blue-900/40 to-blue-800/20', iconColor: 'text-blue-400' },
    { title: 'Total Bookings', value: stats.total_bookings, sub: `${pendingBookings} pending`, icon: CalendarDays, color: 'from-green-900/40 to-green-800/20', iconColor: 'text-green-400' },
    { title: 'Total Revenue', value: fmt(stats.total_revenue || 0), sub: 'From completed payments', icon: DollarSign, color: 'from-yellow-900/40 to-yellow-800/20', iconColor: 'text-yellow-400' },
    { title: 'Active Managers', value: stats.total_managers, sub: 'Currently assigned', icon: Users, color: 'from-orange-900/40 to-orange-800/20', iconColor: 'text-orange-400' },
    { title: 'Occupancy Rate', value: `${occupancyRate}%`, sub: 'Current occupancy', icon: TrendingUp, color: 'from-red-900/40 to-red-800/20', iconColor: 'text-red-400' },
    { title: 'Avg. Response', value: '< 2 min', sub: 'Concierge response time', icon: Clock, color: 'from-teal-900/40 to-teal-800/20', iconColor: 'text-teal-400' },
  ];

  if (loading) return (
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (<div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />))}
    </div>
  );

  return (
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map(card => (
        <div key={card.title} className={`bg-gradient-to-br ${card.color} border border-white/5 rounded-2xl p-5`}>
          <div className="flex items-start justify-between mb-3">
            <div><p className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider">{card.title}</p><p className="text-white text-2xl font-bold mt-1 font-display">{card.value}</p></div>
            <card.icon size={22} className={card.iconColor} />
          </div>
          <p className="text-[#666] text-xs font-sans-hotel">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
