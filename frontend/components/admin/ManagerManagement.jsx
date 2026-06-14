'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Check, X, Shield, UserCheck, UserX } from 'lucide-react';
import { apiGetUsers, apiCreateManager, apiUpdateUserRole, apiGetPermissions, apiSetPermissions } from '../../lib/api';
import { PERMISSION_LABELS } from '../../lib/constants';
import Modal from '../ui/Modal';
import LoadingSpinner from '../ui/LoadingSpinner';

const ALL_PERMISSIONS = ['manage_rooms', 'manage_bookings', 'view_reports', 'manage_customers'];

export default function ManagerManagement() {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [permModal, setPermModal] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ email: '', password: '', full_name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const profiles = await apiGetUsers({ role: 'manager' });
    const perms = await apiGetPermissions();
    const withPerms = (Array.isArray(profiles) ? profiles : []).map(p => ({
      ...p,
      permissions: (Array.isArray(perms) ? perms : []).filter(pm => pm.manager_id === p.id || pm.manager === p.id).map(pm => pm.permission),
    }));
    setManagers(withPerms);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true); setError('');
    const result = await apiCreateManager(form);
    if (!result.ok) { setError(result.data?.error?.email?.[0] || result.data?.error || 'Failed to create manager'); setSaving(false); return; }
    setSaving(false); setModal(false); setForm({ email: '', password: '', full_name: '', phone: '' }); load();
  };

  const handleDelete = async (id) => { await apiUpdateUserRole(id, { role: 'customer', is_active: false }); setDeleteId(null); load(); };

  const openPermModal = (manager) => { setPermModal(manager); setSelectedPerms([...manager.permissions]); };

  const handleSavePerms = async () => {
    if (!permModal) return;
    setSaving(true);
    await apiSetPermissions(permModal.id, selectedPerms);
    setSaving(false); setPermModal(null); load();
  };

  const togglePerm = (p) => { setSelectedPerms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Manager Management</h2>
        <button onClick={() => setModal(true)} className="btn-gold px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm"><Plus size={16} /> Add Manager</button>
      </div>
      {loading ? (<div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>) : managers.length === 0 ? (<div className="text-center py-20 text-[#666] font-sans-hotel"><Shield size={48} className="mx-auto mb-4 text-gold/20" /><p>No managers assigned yet.</p></div>) : (
        <div className="space-y-4">
          {managers.map(manager => (
            <div key={manager.id} className="bg-dark-3 rounded-2xl p-5 border border-white/5 hover:border-gold/20 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-lg">{manager.full_name?.[0]?.toUpperCase() || 'M'}</div>
                  <div>
                    <h3 className="text-white font-semibold font-sans-hotel">{manager.full_name || 'Unnamed Manager'}</h3>
                    <p className="text-[#A89F8C] text-sm font-sans-hotel">{manager.email}</p>
                    {manager.phone && <p className="text-[#666] text-xs font-sans-hotel">{manager.phone}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openPermModal(manager)} className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors" title="Manage Permissions"><Shield size={16} /></button>
                  <button onClick={() => setDeleteId(manager.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {manager.permissions.length === 0 ? (<span className="text-[#666] text-xs font-sans-hotel italic">No permissions assigned</span>) : manager.permissions.map(p => (<span key={p} className="text-xs px-3 py-1 rounded-full bg-gold/10 text-gold border border-gold/20 font-sans-hotel">{PERMISSION_LABELS[p]}</span>))}
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal isOpen={modal} onClose={() => { setModal(false); setError(''); }} title="Create Manager Account" size="md">
        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-sans-hotel">{error}</div>}
        <div className="space-y-4">
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Full Name *</label><input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Manager's full name" /></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Email *</label><input type="email" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Phone</label><input type="tel" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Password *</label><input type="password" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" /></div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => { setModal(false); setError(''); }} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm flex items-center justify-center gap-2"><X size={16} /> Cancel</button>
          <button onClick={handleCreate} disabled={saving || !form.email || !form.password || !form.full_name} className="flex-1 btn-gold py-3 rounded-lg text-sm disabled:opacity-50">{saving ? 'Creating...' : 'Create Manager'}</button>
        </div>
      </Modal>
      <Modal isOpen={!!permModal} onClose={() => setPermModal(null)} title="Manage Permissions" size="md">
        {permModal && (<>
          <p className="text-[#A89F8C] font-sans-hotel text-sm mb-6">Configure access permissions for <span className="text-white">{permModal.full_name}</span></p>
          <div className="space-y-3">
            {ALL_PERMISSIONS.map(p => (
              <button key={p} onClick={() => togglePerm(p)} className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${selectedPerms.includes(p) ? 'border-gold/50 bg-gold/5' : 'border-white/10 hover:border-white/20'}`}>
                <div className="text-left"><div className="text-white font-semibold font-sans-hotel text-sm">{PERMISSION_LABELS[p]}</div></div>
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${selectedPerms.includes(p) ? 'bg-gold border-gold' : 'border-white/20'}`}>{selectedPerms.includes(p) && <Check size={14} className="text-black" />}</div>
              </button>
            ))}
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={() => setPermModal(null)} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm">Cancel</button>
            <button onClick={handleSavePerms} disabled={saving} className="flex-1 btn-gold py-3 rounded-lg text-sm disabled:opacity-50">{saving ? 'Saving...' : 'Save Permissions'}</button>
          </div>
        </>)}
      </Modal>
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Remove Manager" size="sm">
        <p className="text-[#A89F8C] font-sans-hotel text-sm mb-6">This will deactivate the manager account.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm">Cancel</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} className="flex-1 py-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-sans-hotel text-sm">Remove Manager</button>
        </div>
      </Modal>
    </div>
  );
}
