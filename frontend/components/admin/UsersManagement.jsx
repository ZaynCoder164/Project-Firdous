'use client';

import { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Shield } from 'lucide-react';
import { apiGetUsers, apiUpdateUserRole } from '../../lib/api';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    const data = await apiGetUsers({ role: 'customer' });
    setUsers(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (user) => {
    setUpdating(user.id);
    await apiUpdateUserRole(user.id, { is_active: !user.is_active });
    setUpdating(null);
    load();
  };

  const filtered = users.filter(u =>
    !search ||
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Customer Accounts</h2>
        <span className="text-[#A89F8C] text-sm font-sans-hotel">{users.length} total</span>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" />
        <input className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm font-sans-hotel" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <div className="space-y-3">
          {filtered.map(user => (
            <div key={user.id} className="bg-dark-3 rounded-2xl p-5 border border-white/5 hover:border-gold/10 transition-colors flex items-center gap-4">
              <div className="w-11 h-11 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
                {user.full_name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold font-sans-hotel text-sm">{user.full_name || 'Guest'}</div>
                <div className="text-[#A89F8C] text-xs font-sans-hotel">{user.email}</div>
                {user.phone && <div className="text-[#666] text-xs font-sans-hotel">{user.phone}</div>}
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[#666] text-xs font-sans-hotel mb-2">
                  {new Date(user.created_at).toLocaleDateString('en-IN')}
                </div>
                <button
                  onClick={() => toggleActive(user)}
                  disabled={updating === user.id}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-sans-hotel transition-all disabled:opacity-50 ${user.is_active ? 'bg-green-400/10 text-green-400 hover:bg-red-400/10 hover:text-red-400' : 'bg-red-400/10 text-red-400 hover:bg-green-400/10 hover:text-green-400'}`}
                >
                  {updating === user.id ? '...' : user.is_active ? <><UserCheck size={12} /> Active</> : <><UserX size={12} /> Inactive</>}
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-20 text-[#666] font-sans-hotel">
              <Shield size={48} className="mx-auto mb-4 text-gold/20" />
              <p>No customers found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
