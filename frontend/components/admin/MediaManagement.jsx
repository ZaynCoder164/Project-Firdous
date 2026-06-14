'use client';

import { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, ImageIcon, Star, Images, BedDouble } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

function getAuthHeaders() {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Shared upload + media grid panel ─────────────────────────────────────────
function UploadPanel({ uploadEndpoint, fetchEndpoint, extraFields = {}, deleteBase = `${API_BASE}/gallery/`, allowVideo = false }) {
  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [caption, setCaption]     = useState('');
  const [order, setOrder]         = useState(0);
  const [filePreview, setFilePreview] = useState(null);
  const [isVideo, setIsVideo]     = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res  = await fetch(fetchEndpoint);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : (data.results || []));
    } catch { setError('Failed to load media.'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, [fetchEndpoint]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) { setFilePreview(null); setIsVideo(false); return; }
    const videoType = file.type.startsWith('video/');
    setIsVideo(videoType);
    const reader = new FileReader();
    reader.onload = (ev) => setFilePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) { setError('Please select a file.'); return; }
    setUploading(true); setError(''); setSuccess('');
    const form = new FormData();
    if (isVideo) {
      form.append('video', file);
      form.append('media_type', 'video');
    } else {
      form.append('image', file);
      form.append('media_type', 'image');
    }
    form.append('caption', caption);
    form.append('order', order);
    Object.entries(extraFields).forEach(([k, v]) => form.append(k, v));
    try {
      const res = await fetch(uploadEndpoint, { method: 'POST', headers: getAuthHeaders(), body: form });
      if (!res.ok) throw new Error(JSON.stringify(await res.json()));
      setSuccess('Uploaded successfully.');
      setCaption(''); setOrder(0); setFilePreview(null); setIsVideo(false);
      if (fileRef.current) fileRef.current.value = '';
      load();
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    try {
      const res = await fetch(`${deleteBase}${id}/`, { method: 'DELETE', headers: getAuthHeaders() });
      if (!res.ok) throw new Error('Delete failed.');
      setItems(prev => prev.filter(i => i.id !== id));
      setSuccess('Deleted.');
    } catch (err) { setError(err.message); }
  };

  const accept = allowVideo ? 'image/*,video/*' : 'image/*';

  return (
    <div>
      {/* Upload form */}
      <form onSubmit={handleUpload} className="bg-white/[.03] border border-gold/[.12] rounded-xl p-6 mb-8">
        <div className="grid grid-cols-2 gap-4 items-start">
          {/* File picker */}
          <label
            htmlFor="mf-input"
            className="flex flex-col items-center justify-center gap-2.5 p-5 min-h-[140px] overflow-hidden
                       border-2 border-dashed border-gold/25 rounded-xl cursor-pointer
                       hover:border-gold/55 transition-colors"
          >
            {filePreview ? (
              isVideo ? (
                <video src={filePreview} className="w-full h-[140px] object-cover rounded-lg" muted playsInline />
              ) : (
                <img src={filePreview} alt="preview" className="w-full h-[140px] object-cover rounded-lg" />
              )
            ) : (
              <>
                <Upload size={28} className="text-gold opacity-60" />
                <span className="text-[#666] text-[0.72rem] font-sans-hotel">
                  Click to choose {allowVideo ? 'image or video' : 'image'}
                </span>
                <span className="text-[#444] text-[0.62rem] font-sans-hotel">
                  {allowVideo ? 'JPG · PNG · WebP · MP4 · MOV' : 'JPG · PNG · WebP'}
                </span>
              </>
            )}
          </label>
          <input id="mf-input" ref={fileRef} type="file" accept={accept}
            onChange={handleFileChange} className="hidden" />

          {/* Metadata */}
          <div className="flex flex-col gap-3.5">
            <div>
              <label className="block font-sans-hotel text-[0.65rem] font-semibold tracking-[0.1em] uppercase text-[#666] mb-1.5">
                Caption (optional)
              </label>
              <input type="text" value={caption} onChange={e => setCaption(e.target.value)}
                placeholder="e.g. Deluxe room balcony view"
                className="w-full px-3 py-2.5 rounded-lg font-sans-hotel text-[0.8rem]" />
            </div>
            <div>
              <label className="block font-sans-hotel text-[0.65rem] font-semibold tracking-[0.1em] uppercase text-[#666] mb-1.5">
                Display Order
              </label>
              <input type="number" value={order} onChange={e => setOrder(Number(e.target.value))}
                min={0} className="w-full px-3 py-2.5 rounded-lg font-sans-hotel text-[0.8rem]" />
            </div>
            <button type="submit" disabled={uploading}
              className="mt-auto btn-gold px-6 py-[11px] rounded-lg text-xs uppercase tracking-[0.08em]
                         flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed">
              <Upload size={14} />
              {uploading ? 'Uploading…' : `Upload ${isVideo ? 'Video' : 'Image'}`}
            </button>
          </div>
        </div>

        {error   && <p className="text-red-400 text-xs font-sans-hotel mt-3">{error}</p>}
        {success && <p className="text-emerald-400 text-xs font-sans-hotel mt-3">{success}</p>}
      </form>

      {/* Media grid */}
      <p className="text-[#A89F8C] font-sans-hotel text-[0.72rem] font-semibold tracking-[0.12em] uppercase mb-4">
        Uploaded Media ({items.length})
      </p>

      {loading ? (
        <p className="text-[#666] font-sans-hotel text-sm">Loading…</p>
      ) : items.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gold/10 rounded-xl">
          <ImageIcon size={36} className="text-[#333] mx-auto mb-3" />
          <p className="text-[#555] font-sans-hotel text-sm">No media uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
          {items.map(item => (
            <div key={item.id}
              className="rounded-xl overflow-hidden border border-gold/10 bg-[#111] hover:border-gold/30 transition-colors">
              <div className="relative pb-[66%] overflow-hidden">
                {item.media_type === 'video' ? (
                  <video src={item.video_url} muted playsInline
                    className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <img src={item.image_url} alt={item.caption || 'image'}
                    className="absolute inset-0 w-full h-full object-cover" />
                )}
                {item.media_type === 'video' && (
                  <span className="absolute top-2 left-2 bg-black/60 text-gold text-[0.55rem] font-sans-hotel
                                   tracking-wider uppercase px-2 py-0.5 rounded">
                    Video
                  </span>
                )}
              </div>
              <div className="px-3 pt-2.5 pb-3">
                {item.caption && (
                  <p className="text-[#A89F8C] text-[0.72rem] font-sans-hotel mb-2 truncate">{item.caption}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#444] text-[0.62rem] font-sans-hotel">Order: {item.order}</span>
                  <button onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-red-400
                               bg-red-400/[.08] border border-red-400/20 hover:bg-red-400/20 transition-colors">
                    <Trash2 size={12} />
                    <span className="text-[0.62rem] font-sans-hotel">Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Room Photos tab — Category → Individual Room hierarchy ────────────────────
function RoomsTab() {
  const [roomTypes, setRoomTypes]       = useState([]);
  const [allRooms, setAllRooms]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [activeType, setActiveType]     = useState(null);
  const [activeTarget, setActiveTarget] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/room-types/`).then(r => r.json()),
      fetch(`${API_BASE}/rooms/`).then(r => r.json()),
    ]).then(([types, rooms]) => {
      const typeList = Array.isArray(types) ? types : [];
      const roomList = Array.isArray(rooms) ? rooms : [];
      setRoomTypes(typeList);
      setAllRooms(roomList);
      if (typeList.length > 0) {
        setActiveType(typeList[0].id);
        setActiveTarget({ kind: 'type', id: typeList[0].id, label: `${typeList[0].name} — Category Photos` });
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-[#666] font-sans-hotel text-sm">Loading…</p>;
  if (roomTypes.length === 0) return (
    <p className="text-[#666] font-sans-hotel text-sm">
      No room types found. Create a room type first in Room Management.
    </p>
  );

  const isActive = (kind, id) => activeTarget?.kind === kind && activeTarget?.id === id;

  return (
    <div className="grid grid-cols-[240px_1fr] gap-7 items-start">

      {/* Left: category + room tree */}
      <div className="bg-white/[.02] border border-white/5 rounded-xl p-3">
        <p className="text-[#555] font-sans-hotel text-[0.62rem] font-semibold tracking-[0.1em] uppercase mb-3 px-2">
          Select target
        </p>

        {roomTypes.map(rt => (
          <div key={rt.id} className="mb-1">
            {/* Category row */}
            <button
              onClick={() => {
                setActiveType(rt.id);
                setActiveTarget({ kind: 'type', id: rt.id, label: `${rt.name} — Category Photos` });
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[0.75rem]
                          font-sans-hotel transition-colors border-l-2
                          ${isActive('type', rt.id)
                            ? 'bg-gold/10 text-gold border-gold'
                            : 'text-[#A89F8C] border-transparent hover:bg-white/5 hover:text-white'}`}
            >
              <Images size={13} className="shrink-0" />
              <span className="flex-1 truncate">{rt.name}</span>
              <span className="text-[0.58rem] opacity-40">category</span>
            </button>

            {/* Individual rooms under this type */}
            {allRooms
              .filter(r => (r.room_type?.id || r.room_type_id) === rt.id)
              .map(room => (
                <button key={room.id}
                  onClick={() => {
                    setActiveType(rt.id);
                    setActiveTarget({ kind: 'room', id: room.id, label: `Room ${room.room_number} (${rt.name})` });
                  }}
                  className={`w-full flex items-center gap-2 pl-7 pr-3 py-1.5 rounded-lg text-left
                              text-[0.72rem] font-sans-hotel mt-0.5 transition-colors border-l-2
                              ${isActive('room', room.id)
                                ? 'bg-gold/10 text-gold border-gold'
                                : 'text-[#666] border-transparent hover:bg-white/5 hover:text-[#A89F8C]'}`}
                >
                  <BedDouble size={12} className="shrink-0" />
                  Room {room.room_number}
                  <span className="ml-auto text-[0.58rem] opacity-40">Fl. {room.floor_number}</span>
                </button>
              ))
            }

            {activeType === rt.id &&
              allRooms.filter(r => (r.room_type?.id || r.room_type_id) === rt.id).length === 0 && (
              <p className="pl-7 mt-1 text-[#444] text-[0.65rem] font-sans-hotel italic">
                No rooms yet.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Right: upload panel */}
      <div>
        {activeTarget && (
          <>
            <p className="text-[#A89F8C] font-sans-hotel text-[0.72rem] font-semibold tracking-[0.12em] uppercase mb-5">
              Photos → <span className="text-gold">{activeTarget.label}</span>
            </p>
            <UploadPanel
              key={`${activeTarget.kind}-${activeTarget.id}`}
              uploadEndpoint={`${API_BASE}/gallery/`}
              fetchEndpoint={
                activeTarget.kind === 'type'
                  ? `${API_BASE}/gallery/?room_type_id=${activeTarget.id}`
                  : `${API_BASE}/gallery/?room_id=${activeTarget.id}`
              }
              extraFields={
                activeTarget.kind === 'type'
                  ? { room_type_id: activeTarget.id, category: 'interior' }
                  : { room_id: activeTarget.id, category: 'interior' }
              }
            />
          </>
        )}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MediaManagement() {
  const [activeTab, setActiveTab] = useState('hero');

  const tabCls = (id) =>
    `flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-sans-hotel font-medium
     tracking-wider transition-all
     ${activeTab === id
       ? 'gold-gradient text-black shadow-[0_4px_14px_rgba(201,160,39,0.3)]'
       : 'text-[#A89F8C] hover:text-white'}`;

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-display text-white mb-1">Media Library</h2>
        <p className="text-[#666] font-sans-hotel text-sm">
          Upload and manage photos for the hero section, site gallery, and room types.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8">
        <button className={tabCls('hero')} onClick={() => setActiveTab('hero')}>
          <Star size={13} /> Hero Section
        </button>
        <button className={tabCls('gallery')} onClick={() => setActiveTab('gallery')}>
          <Images size={13} /> Site Gallery
        </button>
        <button className={tabCls('rooms')} onClick={() => setActiveTab('rooms')}>
          <BedDouble size={13} /> Room Photos
        </button>
      </div>

      {activeTab === 'hero' && (
        <UploadPanel
          uploadEndpoint={`${API_BASE}/media/`}
          fetchEndpoint={`${API_BASE}/media/?category=hero`}
          extraFields={{ category: 'hero', is_active: 'true' }}
          deleteBase={`${API_BASE}/media/`}
          allowVideo
        />
      )}
      {activeTab === 'gallery' && (
        <UploadPanel
          uploadEndpoint={`${API_BASE}/media/`}
          fetchEndpoint={`${API_BASE}/media/?category=gallery`}
          extraFields={{ category: 'gallery', is_active: 'true' }}
          deleteBase={`${API_BASE}/media/`}
        />
      )}
      {activeTab === 'rooms' && <RoomsTab />}
    </div>
  );
}
