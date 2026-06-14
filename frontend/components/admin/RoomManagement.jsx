'use client';

import { useEffect, useState } from 'react';
import { Plus, CreditCard as Edit2, Trash2, X, Check, Images, BedDouble, Settings2 } from 'lucide-react';
import { apiGetRooms, apiCreateRoom, apiUpdateRoom, apiDeleteRoom } from '../../lib/api';
import Modal from '../ui/Modal';
import LoadingSpinner from '../ui/LoadingSpinner';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

function authHeaders() {
  if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('access_token');
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

const statusColors = {
  available:   'text-green-400 bg-green-400/10',
  occupied:    'text-red-400 bg-red-400/10',
  maintenance: 'text-yellow-400 bg-yellow-400/10',
  reserved:    'text-blue-400 bg-blue-400/10',
};
const typeLabel = { double: 'Double', suite: 'Suite', deluxe: 'Deluxe' };
const fmt = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p);

// ── Room Types tab ────────────────────────────────────────────────────────────
const defaultRTForm = { name: '', type: 'double', description: '', base_price: '', capacity: '2', bed_count: '1', bed_type: '', size_sqft: '300', is_active: true };

function RoomTypesTab() {
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [editRT, setEditRT]       = useState(null);
  const [form, setForm]           = useState(defaultRTForm);
  const [saving, setSaving]       = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleteSlug, setDeleteSlug] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/room-types/`);
      const data = await res.json();
      setRoomTypes(Array.isArray(data) ? data : (data.results || []));
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditRT(null); setSaveError('');
    setForm(defaultRTForm); setModal(true);
  };

  const openEdit = (rt) => {
    setEditRT(rt); setSaveError('');
    setForm({
      name: rt.name, type: rt.type, description: rt.description || '',
      base_price: String(rt.base_price), capacity: String(rt.capacity),
      bed_count: String(rt.bed_count), bed_type: rt.bed_type || '',
      size_sqft: String(rt.size_sqft), is_active: rt.is_active,
    });
    setModal(true);
  };

  const handleSave = async () => {
    setSaving(true); setSaveError('');
    if (!form.name.trim())      { setSaveError('Name is required.');       setSaving(false); return; }
    if (!form.base_price)       { setSaveError('Price is required.');      setSaving(false); return; }

    const payload = {
      name:        form.name.trim(),
      type:        form.type,
      description: form.description.trim(),
      base_price:  parseFloat(form.base_price),
      capacity:    parseInt(form.capacity) || 2,
      bed_count:   parseInt(form.bed_count) || 1,
      bed_type:    form.bed_type.trim(),
      size_sqft:   parseInt(form.size_sqft) || 300,
      is_active:   form.is_active,
    };

    const url = editRT
      ? `${API_BASE}/room-types/${editRT.slug}/update/`
      : `${API_BASE}/room-types/create/`;
    const method = editRT ? 'PUT' : 'POST';

    try {
      const res  = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data.error || data));
      setModal(false); load();
    } catch (err) {
      setSaveError(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (slug) => {
    await fetch(`${API_BASE}/room-types/${slug}/delete/`, { method: 'DELETE', headers: authHeaders() });
    setDeleteSlug(null); load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-[#666] font-sans-hotel text-sm">
          Room types define pricing, capacity and descriptions shared across rooms.
        </p>
        <button onClick={openCreate} className="btn-gold px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm shrink-0">
          <Plus size={16} /> Add Room Type
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : roomTypes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-[#555] font-sans-hotel text-sm mb-1">No room types yet.</p>
          <p className="text-[#444] font-sans-hotel text-xs">Create a room type first, then add individual rooms.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {roomTypes.map(rt => (
            <div key={rt.id} className="flex items-center justify-between px-5 py-4 rounded-xl bg-dark-3 border border-white/5 hover:border-gold/15 transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center shrink-0">
                  <BedDouble size={18} className="text-black" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-semibold font-sans-hotel text-sm">{rt.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold/10 text-gold font-sans-hotel">{typeLabel[rt.type]}</span>
                    {!rt.is_active && <span className="text-xs px-2 py-0.5 rounded-full bg-red-400/10 text-red-400 font-sans-hotel">Inactive</span>}
                  </div>
                  <p className="text-[#555] text-xs font-sans-hotel mt-0.5">
                    {rt.capacity} guests · {rt.size_sqft} sq ft · {rt.bed_count} {rt.bed_type || 'bed'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-gold font-display font-bold text-sm hidden sm:block">
                  {fmt(rt.base_price)}<span className="text-[#555] text-xs font-normal font-sans-hotel">/night</span>
                </span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(rt)} className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => setDeleteSlug(rt.slug)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editRT ? 'Edit Room Type' : 'Add Room Type'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Name *</label>
            <input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Deluxe Mountain View" />
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Type *</label>
            <select className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="double">Double</option>
              <option value="suite">Suite</option>
              <option value="deluxe">Deluxe</option>
            </select>
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Price / Night (₹) *</label>
            <input type="number" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })}
              placeholder="e.g. 12000" />
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Capacity</label>
            <input type="number" min="1" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Size (sq ft)</label>
            <input type="number" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.size_sqft} onChange={e => setForm({ ...form, size_sqft: e.target.value })} />
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Bed Count</label>
            <input type="number" min="1" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.bed_count} onChange={e => setForm({ ...form, bed_count: e.target.value })} />
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Bed Type</label>
            <input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel"
              value={form.bed_type} onChange={e => setForm({ ...form, bed_type: e.target.value })}
              placeholder="e.g. King, Twin, Queen" />
          </div>
          <div className="col-span-2">
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Description</label>
            <textarea rows={3} className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel resize-none"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Describe this room type…" />
          </div>
          <div className="col-span-2 flex items-center gap-3">
            <button type="button" onClick={() => setForm({ ...form, is_active: !form.is_active })}
              className={`w-6 h-6 rounded border flex items-center justify-center transition-all ${form.is_active ? 'bg-gold border-gold' : 'border-white/20'}`}>
              {form.is_active && <Check size={14} className="text-black" />}
            </button>
            <span className="text-[#A89F8C] text-sm font-sans-hotel">Active (visible on website)</span>
          </div>
        </div>
        {saveError && (
          <p className="text-red-400 text-xs font-sans-hotel bg-red-400/10 px-3 py-2 rounded-lg mt-4">{saveError}</p>
        )}
        <div className="flex gap-3 mt-6">
          <button onClick={() => setModal(false)}
            className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm flex items-center justify-center gap-2">
            <X size={16} /> Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="flex-1 btn-gold py-3 rounded-lg text-sm disabled:opacity-50">
            {saving ? 'Saving…' : editRT ? 'Update' : 'Create Room Type'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!deleteSlug} onClose={() => setDeleteSlug(null)} title="Delete Room Type" size="sm">
        <p className="text-[#A89F8C] font-sans-hotel text-sm mb-6">
          This will delete the room type and all rooms linked to it. Are you sure?
        </p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteSlug(null)} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] font-sans-hotel text-sm">Cancel</button>
          <button onClick={() => deleteSlug && handleDelete(deleteSlug)} className="flex-1 py-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 font-sans-hotel text-sm">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

// ── Rooms tab ─────────────────────────────────────────────────────────────────
function RoomsTab() {
  const [rooms, setRooms]         = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [editRoom, setEditRoom]   = useState(null);
  const [form, setForm]           = useState({ room_type_id: '', room_number: '', floor_number: '1', status: 'available', is_featured: false });
  const [saving, setSaving]       = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleteId, setDeleteId]   = useState(null);
  const [filterType, setFilterType] = useState('all');

  const load = async () => {
    const data = await apiGetRooms();
    setRooms(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const loadTypes = async () => {
    try {
      const res  = await fetch(`${API_BASE}/room-types/`);
      const data = await res.json();
      setRoomTypes(Array.isArray(data) ? data : (data.results || []));
    } catch {}
  };

  useEffect(() => { load(); loadTypes(); }, []);

  const openCreate = () => {
    setEditRoom(null); setSaveError('');
    setForm({ room_type_id: roomTypes[0]?.id || '', room_number: '', floor_number: '1', status: 'available', is_featured: false });
    setModal(true);
  };

  const openEdit = (room) => {
    setEditRoom(room); setSaveError('');
    setForm({ room_type_id: room.room_type_id || '', room_number: room.room_number || '', floor_number: String(room.floor_number || 1), status: room.status || 'available', is_featured: room.is_featured || false });
    setModal(true);
  };

  const handleSave = async () => {
    setSaving(true); setSaveError('');
    if (!form.room_type_id)         { setSaveError('Please select a room type.'); setSaving(false); return; }
    if (!form.room_number.trim())   { setSaveError('Room number is required.');   setSaving(false); return; }

    const payload = { room_type_id: form.room_type_id, room_number: form.room_number.trim(), floor_number: parseInt(form.floor_number) || 1, status: form.status, is_featured: form.is_featured };
    const result  = editRoom ? await apiUpdateRoom(editRoom.id, payload) : await apiCreateRoom(payload);

    if (!result.ok) {
      const msg = result.data?.error || result.data?.detail || 'Something went wrong.';
      setSaveError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
      setSaving(false); return;
    }
    setSaving(false); setModal(false); load();
  };

  const handleDelete = async (id) => { await apiDeleteRoom(id); setDeleteId(null); load(); };

  const filtered = filterType === 'all' ? rooms : rooms.filter(r => r.room_type === filterType);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2 flex-wrap">
          {['all', 'double', 'suite', 'deluxe'].map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-sans-hotel uppercase tracking-wider transition-all ${filterType === t ? 'gold-gradient text-black' : 'border border-gold/20 text-[#A89F8C] hover:border-gold/50'}`}>
              {t === 'all' ? 'All' : typeLabel[t]}
            </button>
          ))}
        </div>
        <button onClick={openCreate} className="btn-gold px-5 py-2.5 rounded-lg flex items-center gap-2 text-sm shrink-0">
          <Plus size={16} /> Add Room
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-[#555] font-sans-hotel text-sm mb-1">No rooms yet.</p>
          <p className="text-[#444] font-sans-hotel text-xs">Make sure you've created at least one room type first.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(room => (
            <div key={room.id} className="bg-dark-3 rounded-2xl overflow-hidden border border-white/5 hover:border-gold/20 transition-colors">
              <div className="relative h-44 overflow-hidden">
                <img
                  src={room.images?.[0] || 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=600'}
                  alt={room.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3"><span className="gold-gradient text-black text-xs font-bold px-2.5 py-1 rounded-full font-sans-hotel">{typeLabel[room.room_type] || room.room_type}</span></div>
                <div className="absolute top-3 right-3"><span className={`text-xs px-2.5 py-1 rounded-full font-sans-hotel font-medium ${statusColors[room.status]}`}>{room.status}</span></div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-white font-semibold font-sans-hotel text-sm">{room.name}</h3>
                  {room.is_featured && <span className="text-gold text-xs font-sans-hotel">Featured</span>}
                </div>
                <p className="text-[#666] text-xs mb-3">Room {room.room_number} · Floor {room.floor_number} · {room.size_sqft} sq ft</p>
                <div className="flex items-center justify-between">
                  <span className="text-gold font-bold font-display">{fmt(room.price_per_night)}<span className="text-[#666] text-xs font-sans-hotel font-normal">/night</span></span>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(room)} className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => setDeleteId(room.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editRoom ? 'Edit Room' : 'Add New Room'} size="lg">
        <div className="space-y-5">
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-2">Room Type *</label>
            {roomTypes.length === 0 ? (
              <p className="text-[#555] text-xs font-sans-hotel py-2">No room types found — create one in the Room Types tab first.</p>
            ) : (
              <div className="space-y-2">
                {roomTypes.map(rt => (
                  <button key={rt.id} type="button" onClick={() => setForm({ ...form, room_type_id: rt.id })}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-left ${form.room_type_id === rt.id ? 'border-gold/60 bg-gold/5' : 'border-white/8 hover:border-white/20'}`}>
                    <div>
                      <p className={`text-sm font-sans-hotel font-medium ${form.room_type_id === rt.id ? 'text-gold' : 'text-white'}`}>{rt.name}</p>
                      <p className="text-[#555] text-xs font-sans-hotel mt-0.5">{typeLabel[rt.type]} · {rt.capacity} guests · {rt.size_sqft} sq ft</p>
                    </div>
                    <span className={`text-sm font-display font-bold ${form.room_type_id === rt.id ? 'text-gold' : 'text-[#666]'}`}>{fmt(rt.base_price)}<span className="text-xs font-normal font-sans-hotel">/night</span></span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Room Number *</label>
              <input className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} placeholder="e.g. 101" />
            </div>
            <div>
              <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Floor</label>
              <input type="number" min="1" className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.floor_number} onChange={e => setForm({ ...form, floor_number: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-[#A89F8C] text-xs font-sans-hotel uppercase tracking-wider block mb-1">Status</label>
            <select className="w-full px-3 py-2.5 rounded-lg text-sm font-sans-hotel" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
              <option value="reserved">Reserved</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setForm({ ...form, is_featured: !form.is_featured })}
              className={`w-6 h-6 rounded border flex items-center justify-center transition-all ${form.is_featured ? 'bg-gold border-gold' : 'border-white/20'}`}>
              {form.is_featured && <Check size={14} className="text-black" />}
            </button>
            <span className="text-[#A89F8C] text-sm font-sans-hotel">Featured on homepage</span>
          </div>
          <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-gold/5 border border-gold/15">
            <Images size={15} className="text-gold mt-0.5 shrink-0" />
            <p className="text-[#A89F8C] text-xs font-sans-hotel leading-relaxed">
              Photos → <span className="text-gold font-semibold">Media Library → Room Photos</span>
            </p>
          </div>
          {saveError && <p className="text-red-400 text-xs font-sans-hotel bg-red-400/10 px-3 py-2 rounded-lg">{saveError}</p>}
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => setModal(false)} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] hover:text-white transition-colors font-sans-hotel text-sm flex items-center justify-center gap-2"><X size={16} /> Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 btn-gold py-3 rounded-lg text-sm disabled:opacity-50">{saving ? 'Saving…' : editRoom ? 'Update Room' : 'Create Room'}</button>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Room" size="sm">
        <p className="text-[#A89F8C] font-sans-hotel text-sm mb-6">This action cannot be undone. Are you sure?</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-lg border border-white/10 text-[#A89F8C] font-sans-hotel text-sm">Cancel</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} className="flex-1 py-3 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 font-sans-hotel text-sm">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RoomManagement() {
  const [activeTab, setActiveTab] = useState('types');

  const tabCls = (id) =>
    `flex items-center gap-1.5 px-[18px] py-[7px] rounded-lg text-[0.8rem] font-sans-hotel font-medium
     tracking-[0.05em] transition-all cursor-pointer
     ${activeTab === id
       ? 'gold-gradient text-black shadow-[0_4px_14px_rgba(201,160,39,0.25)]'
       : 'bg-transparent text-[#A89F8C]'}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Room Management</h2>
        <div className="flex gap-1.5">
          <button className={tabCls('types')} onClick={() => setActiveTab('types')}>
            <Settings2 size={14} /> Room Types
          </button>
          <button className={tabCls('rooms')} onClick={() => setActiveTab('rooms')}>
            <BedDouble size={14} /> Rooms
          </button>
        </div>
      </div>

      {activeTab === 'types' ? <RoomTypesTab /> : <RoomsTab />}
    </div>
  );
}
