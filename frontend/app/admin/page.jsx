'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminStats from '../../components/admin/AdminStats';
import RoomManagement from '../../components/admin/RoomManagement';
import ManagerManagement from '../../components/admin/ManagerManagement';
import BookingManagement from '../../components/admin/BookingManagement';
import Analytics from '../../components/admin/Analytics';
import UsersManagement from '../../components/admin/UsersManagement';
import CouponsManagement from '../../components/admin/CouponsManagement';
import ReviewsManagement from '../../components/admin/ReviewsManagement';
import ContactMessages from '../../components/admin/ContactMessages';
import MediaManagement from '../../components/admin/MediaManagement';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until auth is fully resolved before making any routing decision
    if (loading) return;

    if (!user) {
      // No user at all — send to login
      router.push('/login');
      return;
    }

    if (user.role !== 'super_admin') {
      // Logged in but not an admin — back to home
      router.push('/');
    }
  }, [user, loading, router]);

  // Show spinner while auth is loading OR while waiting for redirect to fire
  if (loading || !user) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[#666] text-sm font-sans-hotel">Verifying access...</p>
      </div>
    );
  }

  // Extra safety — render nothing until redirect fires
  if (user.role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const content = {
    dashboard: (
      <div>
        <div className="mb-8">
          <h2 className="text-2xl font-display text-white mb-1">Dashboard Overview</h2>
          <p className="text-[#666] font-sans-hotel text-sm">
            Welcome back, {user.full_name || 'Admin'}. Here's what's happening today.
          </p>
        </div>
        <AdminStats />
      </div>
    ),
    rooms:     <RoomManagement />,
    bookings:  <BookingManagement />,
    users:     <UsersManagement />,
    managers:  <ManagerManagement />,
    coupons:   <CouponsManagement />,
    reviews:   <ReviewsManagement />,
    contacts:  <ContactMessages />,
    media:     <MediaManagement />,
    analytics: <Analytics />,
    settings: (
      <div>
        <h2 className="text-2xl font-display text-white mb-4">Settings</h2>
        <p className="text-[#A89F8C] font-sans-hotel">Settings panel coming soon.</p>
      </div>
    ),
  };

  return (
    <div className="flex min-h-screen bg-dark text-[#F5F0E8]">
      <AdminSidebar activeTab={tab} onTabChange={setTab} />
      <main className="flex-1 p-8 overflow-y-auto">
        {content[tab]}
      </main>
    </div>
  );
}
