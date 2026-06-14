'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import ManagerSidebar from '../../components/manager/ManagerSidebar';
import AdminStats from '../../components/admin/AdminStats';
import RoomManagement from '../../components/admin/RoomManagement';
import BookingManagement from '../../components/admin/BookingManagement';
import Analytics from '../../components/admin/Analytics';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function ManagerPage() {
  const [tab, setTab] = useState('dashboard');
  const { user, permissions, loading } = useAuth();
  const router = useRouter();

  useEffect(() => { if (!loading && (!user || user.role !== 'manager')) { router.push('/'); } }, [user, loading, router]);

  if (loading) return <div className="min-h-screen bg-dark flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!user || user.role !== 'manager') return null;

  const content = {
    dashboard: (<div><h2 className="text-2xl font-display text-white mb-6">Manager Dashboard</h2><AdminStats /></div>),
    rooms: permissions.includes('manage_rooms') ? <RoomManagement /> : <PermDenied />,
    bookings: permissions.includes('manage_bookings') ? <BookingManagement /> : <PermDenied />,
    reports: permissions.includes('view_reports') ? <Analytics /> : <PermDenied />,
    customers: permissions.includes('manage_customers') ? <CustomersList /> : <PermDenied />,
  };

  return (
    <div className="flex min-h-screen bg-dark text-[#F5F0E8]">
      <ManagerSidebar activeTab={tab} onTabChange={setTab} />
      <main className="flex-1 p-8 overflow-y-auto">{content[tab]}</main>
    </div>
  );
}

function PermDenied() {
  return (<div className="text-center py-20"><p className="text-[#666] font-sans-hotel text-lg">You do not have permission to access this section.</p></div>);
}

function CustomersList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('../../lib/api').then(({ apiGetUsers }) => {
      apiGetUsers({ role: 'customer' }).then(data => { setCustomers(Array.isArray(data) ? data : []); setLoading(false); });
    });
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div>
      <h2 className="text-2xl font-display text-white mb-6">Customers</h2>
      <div className="space-y-3">
        {customers.map(c => (
          <div key={c.id} className="bg-dark-3 rounded-2xl p-5 border border-white/5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-sm">{c.full_name?.[0]?.toUpperCase() || 'C'}</div>
            <div className="flex-1"><div className="text-white font-sans-hotel font-semibold text-sm">{c.full_name || 'Guest'}</div><div className="text-[#A89F8C] text-xs font-sans-hotel">{c.email}</div></div>
            <span className={`text-xs px-2 py-1 rounded-full font-sans-hotel ${c.is_active ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>{c.is_active ? 'Active' : 'Inactive'}</span>
          </div>
        ))}
        {customers.length === 0 && <p className="text-[#666] text-center font-sans-hotel py-10">No customers yet.</p>}
      </div>
    </div>
  );
}
