'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, X, Tag, Check } from 'lucide-react';
import { apiGetCoupons, apiCreateCoupon } from '../../lib/api';
import Modal from '../ui/Modal';
import LoadingSpinner from '../ui/LoadingSpinner';

const defaultForm = {
  code: '', description: '', discount_type: 'percentage', discount_value: '',
  max_uses: '', valid_from: '', valid_until: '', is_active: true,
};

export default function CouponsManagement() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const data = await apiGetCoupons();
    setCoupons(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true); setError('');
    const payload = {
      ...form,
      discount_value: parseFloat(form.discount_value),
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
    };
    const result = await apiCreateCoupon(payload);
    if (!result.ok) {
      setError(result.data?.error || 'Failed to create coupon');
      setSaving(false); return;
    }
    setSaving(false); setModal(false); setForm(defaultForm); load();
  };

  const statusBadge = (c) => {
    const today = new Date().toISOString().split('T')[0];
    if (!c.is_active) return { label: 'Inactive', cls: 'text-gray-400 bg-gray-400/10' };
    if (c.valid_until < today) return { label: 'Expired', cls: 'text-red-400 bg-red-400/10' };
    if (c.valid_from > today) return { label: 'Upcoming', cls: 'text-blue-400 bg-blue-400/10' };
    if (c.is_exhausted) return { label: 'Exhausted', cls: 'text-orange-400 bg-orange-400/10' };
    return { label: 'Active', cls: 'text-green-400 bg-green-400/10' };
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Coupon Management</h2>
        <button onClick={() => { setForm(defaultForm); setModal(true); }} className="btn-gold px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm">
          <Plus size={16} /> New Coupon
        </button>
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <div className="space-y-3">
          {coupons.map(c => {
            const badge = statusBadge(c);
            return (
              <div key={c.id} className="bg-dark-3 rounded-2xl p-5 border border-white/5 hover:border-gold/10 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center flex-shrink-0">
                      <Tag size={16} className="text-black" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold font-sans-hotel tracking-wider">{c.code}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-sans-hotel ${badge.cls}`}>{badge.label}</span>
                      </div>
                      <div className="text-[#A89F8C] text-xs font-sans-hotel mt-0.5">{c.description || 'No description'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-gold font-bold font-display text-lg">
                      {c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}
                    </div>
                    <div className="text-[#666] text-xs font-sans-hotel">{c.discount_type} off</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-4 text-xs font-sans-hotel">
                  <div><div className="text-[#666]">Valid From</div><div className="text-[#A89F8C]">{c.valid_from}</div></div>
                  <div><div className="text-[#666]">Valid Until</div><div className="text-[#A89F8C]">{c.valid_until}</div></div>
                  <div><div className="text-[#666]">Usage</div><div className="text-[#A89F8C]">{c.used_count} / {c.max_uses ?? '∞'}</div></div>
                </div>
              </div>
            );
          })}
          {coupons.length === 0 && (
            <div className="text-center py-20 text-[#666] font-sans-hotel">
              <Tag size={48} className="mx-auto mb-4 text-gold/20" />
              <p>No coupons created yet.</p>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => { setModal(false); setError(''); }} title="Create Coupon" size="lg">
        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-sans-hotel">{error}</div>}
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Coupon Code *</label><input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel uppercase" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. DIWALI20" /></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Discount Type *</label><select className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}><option value="percentage">Percentage (%)</option><option value="flat">Flat Amount (₹)</option></select></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Discount Value *</label><input type="number" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} placeholder={form.discount_type === 'percentage' ? 'e.g. 20' : 'e.g. 500'} /></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Max Uses (leave blank for unlimited)</label><input type="number" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })} placeholder="e.g. 100" /></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Valid From *</label><input type="date" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.valid_from} onChange={e => setForm({ ...form, valid_from: e.target.value })} /></div>
          <div><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Valid Until *</label><input type="date" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.valid_until} onChange={e => setForm({ ...form, valid_until: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Description</label><input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="e.g. Diwali festive offer" /></div>
          <div className="md:col-span-2 flex items-center gap-3">
            <button onClick={() => setForm({ ...form, is_active: !form.is_active })} className={`w-6 h-6 rounded border flex items-center justify-center transition-all ${form.is_active ? 'bg-gold border-gold' : 'border-white/20'}`}>{form.is_active && <Check size={14} className="text-black" />}</button>
            <span className="text-[#A89F8C] text-sm font-sans-hotel">Active immediately</span>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => { setModal(false); setError(''); }} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm flex items-center justify-center gap-2"><X size={16} /> Cancel</button>
          <button onClick={handleCreate} disabled={saving || !form.code || !form.discount_value || !form.valid_from || !form.valid_until} className="flex-1 btn-gold py-3 rounded-lg text-sm disabled:opacity-50">{saving ? 'Creating...' : 'Create Coupon'}</button>
        </div>
      </Modal>
    </div>
  );
}
