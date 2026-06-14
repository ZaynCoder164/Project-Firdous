'use client';

import { Crown, LayoutDashboard, BedDouble, Users, CalendarDays, BarChart3, Settings, LogOut, ChevronRight, Shield, Tag, Star, MessageSquare, UserCog, Images } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';

const navItems = [
  { id: 'dashboard',  label: 'Dashboard',        icon: LayoutDashboard },
  { id: 'bookings',   label: 'Bookings',          icon: CalendarDays },
  { id: 'rooms',      label: 'Rooms',             icon: BedDouble },
  { id: 'users',      label: 'Customers',         icon: Users },
  { id: 'managers',   label: 'Managers',          icon: UserCog },
  { id: 'coupons',    label: 'Coupons',           icon: Tag },
  { id: 'reviews',    label: 'Reviews',           icon: Star },
  { id: 'contacts',   label: 'Messages',          icon: MessageSquare },
  { id: 'media',      label: 'Media Library',     icon: Images },
  { id: 'analytics',  label: 'Analytics',         icon: BarChart3 },
  { id: 'settings',   label: 'Settings',          icon: Settings },
];

export default function AdminSidebar({ activeTab, onTabChange }) {
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => { await signOut(); router.push('/'); };

  return (
    <aside className="w-64 bg-[#0D0D0D] border-r border-gold/10 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gold/10">
        <button onClick={() => router.push('/')} className="flex items-center gap-2 group">
          <Crown className="text-gold w-6 h-6 group-hover:scale-110 transition-transform" />
          <div>
            <div className="gold-text-gradient font-display text-base font-bold tracking-widest">Hotel Firdous</div>
            <div className="text-[#666] text-xs font-sans-hotel tracking-wider">Master Dashboard</div>
          </div>
        </button>
      </div>

      {/* Admin profile card */}
      <div className="p-4 mx-4 mt-4 rounded-xl glass">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-sm">
            {profile?.full_name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-semibold truncate font-sans-hotel">{profile?.full_name || 'Admin'}</div>
            <div className="text-gold text-xs font-sans-hotel flex items-center gap-1"><Shield size={10} /> Super Admin</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-0.5 mt-4 overflow-y-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
              activeTab === item.id
                ? 'gold-gradient text-black shadow-lg'
                : 'text-[#A89F8C] hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={17} />
              <span className="text-sm font-sans-hotel font-medium">{item.label}</span>
            </div>
            {activeTab === item.id && <ChevronRight size={13} />}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gold/10 space-y-1">
        <button onClick={() => router.push('/')} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[#A89F8C] hover:text-white hover:bg-white/5 transition-all text-sm font-sans-hotel">
          <Crown size={17} /> View Hotel Site
        </button>
        <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-400/10 transition-all text-sm font-sans-hotel">
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
