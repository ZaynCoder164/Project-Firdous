'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users, Maximize2, BedDouble, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiGetRoomType } from '../../../lib/api';
import { ROOM_TYPE_LABELS } from '../../../lib/constants';
import Navbar from '../../../components/home/Navbar';
import Footer from '../../../components/home/Footer';
import BookingForm from '../../../components/booking/BookingForm';
import PaymentModal from '../../../components/booking/PaymentModal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function RoomTypePage() {
  const { id: slug } = useParams();
  const router = useRouter();
  const [roomType, setRoomType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    if (slug) apiGetRoomType(slug).then(d => { setRoomType(d); setLoading(false); });
  }, [slug]);

  const fmt = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p);

  if (loading) return <div className="min-h-screen bg-dark flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!roomType) return <div className="min-h-screen bg-dark flex items-center justify-center text-white font-display text-2xl">Room type not found</div>;

  const images = roomType.gallery?.length
    ? roomType.gallery.map(g => g.image_url).filter(Boolean)
    : ['https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1200'];

  return (
    <div className="min-h-screen bg-dark text-[#F5F0E8]">
      <Navbar />
      <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[#A89F8C] hover:text-gold transition-colors mb-8 font-sans-hotel text-sm">
          <ArrowLeft size={16} /> Back to Rooms
        </button>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: gallery + details */}
          <div className="lg:col-span-3 space-y-6">
            {/* Image carousel */}
            <div className="relative rounded-2xl overflow-hidden h-[400px] sm:h-[500px]">
              <img src={images[imgIdx]} alt={roomType.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx(p => (p - 1 + images.length) % images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={() => setImgIdx(p => (p + 1) % images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70">
                    <ChevronRight size={20} />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setImgIdx(i)}
                        className={`transition-all rounded-full ${i === imgIdx ? 'w-8 h-2 bg-gold' : 'w-2 h-2 bg-white/50'}`} />
                    ))}
                  </div>
                </>
              )}
              <div className="absolute top-4 left-4">
                <span className="gold-gradient text-black text-xs font-bold px-3 py-1 rounded-full font-sans-hotel uppercase">
                  {ROOM_TYPE_LABELS[roomType.type]}
                </span>
              </div>
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((src, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`flex-shrink-0 rounded-xl overflow-hidden h-20 w-28 border-2 transition-all ${i === imgIdx ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Details */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-display text-white mb-2">{roomType.name}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-[#A89F8C] font-sans-hotel text-sm">
                    <span className="flex items-center gap-1.5"><Users size={14} className="text-gold" /> Up to {roomType.capacity} guests</span>
                    <span className="flex items-center gap-1.5"><Maximize2 size={14} className="text-gold" /> {roomType.size_sqft} sq ft</span>
                    <span className="flex items-center gap-1.5"><BedDouble size={14} className="text-gold" /> {roomType.bed_count} {roomType.bed_type || 'bed'}{roomType.bed_count > 1 ? 's' : ''}</span>
                    <span className="flex items-center gap-1.5"><Star size={14} className="text-gold fill-gold" /> 4.9</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-gold text-3xl font-bold font-display">{fmt(roomType.base_price)}</span>
                  <span className="text-[#A89F8C] text-sm ml-1 font-sans-hotel">/night</span>
                </div>
              </div>

              <p className="text-[#A89F8C] leading-relaxed font-sans-hotel mb-8">{roomType.description}</p>

              {(roomType.amenities || []).length > 0 && (
                <>
                  <h3 className="text-white font-display text-xl mb-4">Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {roomType.amenities.map(a => (
                      <div key={a.id} className="flex items-center gap-2 glass rounded-xl px-4 py-3">
                        <Star size={14} className="text-gold flex-shrink-0" />
                        <span className="text-sm font-sans-hotel text-[#D4C9B8]">{a.name}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right: booking form */}
          <div className="lg:col-span-2">
            <div className="bg-dark-3 rounded-2xl p-6 border border-gold/20 sticky top-28">
              <h3 className="text-white font-display text-xl mb-6">Book This Room</h3>
              <BookingForm
                roomType={roomType}
                onLoginRequired={() => router.push('/login')}
                onSuccess={(bookingId, payId, amount, orderId, keyId) =>
                  setPayment({ bookingId, paymentId: payId, amount, orderId, keyId })
                }
              />
            </div>
          </div>
        </div>
      </div>
      <Footer />

      {payment && (
        <PaymentModal
          isOpen={true}
          bookingId={payment.bookingId}
          paymentId={payment.paymentId}
          amount={payment.amount}
          orderId={payment.orderId}
          keyId={payment.keyId}
          guestName=""
          guestEmail=""
          roomName={roomType.name}
          onSuccess={() => { setPayment(null); router.push('/rooms'); }}
          onClose={() => setPayment(null)}
        />
      )}
    </div>
  );
}
