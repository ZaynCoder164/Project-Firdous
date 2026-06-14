'use client';

import { Crown, LayoutDashboard, BedDouble, CalendarDays, BarChart3, Users, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

const permTabMap = { manage_rooms: 'rooms', manage_bookings: 'bookings', view_reports: 'reports', manage_customers: 'customers' };

export default function ManagerSidebar({ activeTab, onTabChange }) {
  const { profile, permissions, signOut } = useAuth();
  const router = useRouter();
  const handleSignOut = async () => { await signOut(); router.push('/'); };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, alwaysShow: true },
    { id: 'rooms', label: 'Rooms', icon: BedDouble, permission: 'manage_rooms' },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays, permission: 'manage_bookings' },
    { id: 'reports', label: 'Reports', icon: BarChart3, permission: 'view_reports' },
    { id: 'customers', label: 'Customers', icon: Users, permission: 'manage_customers' },
  ].filter(item => item.alwaysShow || (item.permission && permissions.includes(item.permission)));

  return (
    <aside className="w-64 bg-[#0D0D0D] border-r border-gold/10 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-gold/10">
        <button onClick={() => router.push('/')} className="flex items-center gap-2 group">
          <Crown className="text-gold w-6 h-6 group-hover:scale-110 transition-transform" />
          <div>
            <div className="gold-text-gradient font-display text-base font-bold tracking-widest">Hotel Firdous</div>
            <div className="text-[#666] text-xs font-sans-hotel tracking-wider">Manager Portal</div>
          </div>
        </button>
      </div>
      <div className="p-4 mx-4 mt-4 rounded-xl glass">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">{profile?.full_name?.[0]?.toUpperCase() || 'M'}</div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-semibold truncate font-sans-hotel">{profile?.full_name || 'Manager'}</div>
            <div className="text-blue-400 text-xs font-sans-hotel">Manager</div>
          </div>
        </div>
      </div>
      {permissions.length > 0 && (
        <div className="px-4 mt-4">
          <p className="text-[#444] text-xs font-sans-hotel uppercase tracking-wider mb-2">Access Level</p>
          <div className="flex flex-wrap gap-1">{permissions.map(p => (<span key={p} className="text-xs px-2 py-0.5 rounded bg-gold/10 text-gold/70 font-sans-hotel">{permTabMap[p]}</span>))}</div>
        </div>
      )}
      <nav className="flex-1 p-4 space-y-1 mt-4 overflow-y-auto">
        {navItems.map(item => (
          <button key={item.id} onClick={() => onTabChange(item.id)} className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === item.id ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' : 'text-[#A89F8C] hover:text-white hover:bg-white/5'}`}>
            <div className="flex items-center gap-3"><item.icon size={18} /><span className="text-sm font-sans-hotel font-medium">{item.label}</span></div>
            {activeTab === item.id && <ChevronRight size={14} />}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gold/10 space-y-2">
        <button onClick={() => router.push('/')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#A89F8C] hover:text-white hover:bg-white/5 transition-all text-sm font-sans-hotel"><Crown size={18} />View Hotel Site</button>
        <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-all text-sm font-sans-hotel"><LogOut size={18} />Sign Out</button>
      </div>
    </aside>
  );
}
