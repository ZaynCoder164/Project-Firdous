'use client';

import { useEffect, useState } from 'react';
import { Users, Maximize2, Star, ArrowRight, BedDouble } from 'lucide-react';
import { apiGetRoomTypes } from '../../lib/api';
import { ROOM_TYPE_LABELS } from '../../lib/constants';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useRouter } from 'next/navigation';

export default function RoomsPage() {
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const router = useRouter();

  useEffect(() => {
    apiGetRoomTypes().then(data => { setRoomTypes(data); setLoading(false); });
  }, []);

  const fmt = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p);

  const filtered = filter === 'all' ? roomTypes : roomTypes.filter(rt => rt.type === filter);

  return (
    <div className="min-h-screen bg-dark text-[#F5F0E8]">
      <Navbar />
      <div className="pt-24">
        <div className="relative py-20 bg-dark-2 overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="" className="w-full h-full object-cover opacity-15" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-2/90 to-dark-2" />
          </div>
          <div className="relative text-center">
            <span className="text-gold text-xs tracking-[0.3em] uppercase font-sans-hotel">Our Accommodations</span>
            <h1 className="text-5xl sm:text-6xl font-display mt-3 mb-4 text-white">Rooms & <span className="gold-text-gradient">Suites</span></h1>
            <div className="section-divider mx-auto mb-4" />
            <p className="text-[#A89F8C] max-w-xl mx-auto font-sans-hotel">Discover our collection of meticulously designed accommodations.</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          {/* Type filter */}
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            {['all', 'double', 'suite', 'deluxe'].map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className={`px-5 py-2 rounded-full text-xs font-sans-hotel uppercase tracking-wider transition-all ${filter === t ? 'gold-gradient text-black' : 'border border-gold/20 text-[#A89F8C] hover:border-gold/50'}`}>
                {t === 'all' ? 'All Categories' : ROOM_TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              <p className="text-[#666] text-sm font-sans-hotel mb-6">
                {filtered.length} room categor{filtered.length !== 1 ? 'ies' : 'y'} available
              </p>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map(rt => (
                  <div key={rt.id} className="room-card bg-dark-3 rounded-2xl overflow-hidden border border-white/5 hover:border-gold/30 transition-colors card-hover">
                    <div className="relative overflow-hidden h-56">
                      <img
                        src={rt.gallery?.[0]?.image_url || 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800'}
                        alt={rt.name}
                        className="w-full h-full object-cover room-card-img"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <div className="absolute top-4 left-4">
                        <span className="gold-gradient text-black text-xs font-bold px-3 py-1 rounded-full font-sans-hotel uppercase">
                          {ROOM_TYPE_LABELS[rt.type]}
                        </span>
                      </div>
                      <div className="absolute top-4 right-4 flex items-center gap-1 glass rounded-full px-2.5 py-1">
                        <Star size={12} className="text-gold fill-gold" />
                        <span className="text-white text-xs font-sans-hotel">4.9</span>
                      </div>
                      {rt.gallery?.length > 1 && (
                        <div className="absolute bottom-4 right-4 flex items-center gap-1 glass rounded-full px-2.5 py-1">
                          <BedDouble size={12} className="text-gold" />
                          <span className="text-white text-xs font-sans-hotel">{rt.gallery.length} photos</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="text-white font-display text-xl mb-2">{rt.name}</h3>
                      <p className="text-[#A89F8C] text-sm leading-relaxed mb-4 font-sans-hotel line-clamp-2">{rt.description}</p>
                      <div className="flex flex-wrap gap-3 mb-4">
                        <span className="flex items-center gap-1.5 text-xs text-[#A89F8C] font-sans-hotel">
                          <Users size={13} className="text-gold" /> Up to {rt.capacity} guests
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-[#A89F8C] font-sans-hotel">
                          <Maximize2 size={13} className="text-gold" /> {rt.size_sqft} sq ft
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-5">
                        {(rt.amenities || []).slice(0, 3).map(a => (
                          <span key={a.id} className="text-xs px-2 py-0.5 rounded bg-white/5 text-[#A89F8C] font-sans-hotel">{a.name}</span>
                        ))}
                        {(rt.amenities || []).length > 3 && (
                          <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-[#666] font-sans-hotel">+{rt.amenities.length - 3} more</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-gold font-bold text-xl font-display">{fmt(rt.base_price)}</span>
                          <span className="text-[#666] text-xs ml-1 font-sans-hotel">/night</span>
                        </div>
                        <button
                          onClick={() => router.push(`/rooms/${rt.slug}`)}
                          className="flex items-center gap-2 btn-gold px-5 py-2.5 rounded-lg text-xs">
                          View & Book <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {filtered.length === 0 && (
                <div className="text-center py-20 text-[#666] font-sans-hotel">
                  <BedDouble size={48} className="mx-auto mb-4 text-gold/20" />
                  <p>No room categories available at the moment.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
