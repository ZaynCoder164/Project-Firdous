'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { apiVerifyRazorpayPayment } from '../../lib/api';

export default function PaymentModal({ isOpen, bookingId, paymentId, amount, orderId, keyId, guestName, guestEmail, roomName, onSuccess, onClose }) {
  const [status, setStatus] = useState('idle');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (window.Razorpay) { setLoaded(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => setLoaded(true);
    document.body.appendChild(script);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !loaded || status !== 'idle') return;
    openRazorpay();
  }, [isOpen, loaded]);

  const openRazorpay = () => {
    if (!window.Razorpay) return;
    const options = {
      key: keyId, amount: amount * 100, currency: 'INR', name: 'Hotel Firdous', description: `Booking for ${roomName}`, order_id: orderId,
      prefill: { name: guestName, email: guestEmail }, theme: { color: '#C9A027' },
      modal: { ondismiss: () => setStatus('failed') },
      handler: async (response) => {
        setStatus('processing');
        try {
          const data = await apiVerifyRazorpayPayment({ razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature, payment_id: paymentId, booking_id: bookingId });
          if (data.success) { setStatus('success'); setTimeout(onSuccess, 2000); } else { setStatus('failed'); }
        } catch { setStatus('failed'); }
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111] border border-gold/20 rounded-2xl p-10 max-w-sm w-full text-center">
        {status === 'idle' && (<><Loader2 size={48} className="text-gold animate-spin mx-auto mb-4" /><h3 className="text-white text-xl font-display mb-2">Opening Payment</h3><p className="text-[#A89F8C] text-sm font-sans-hotel">Please complete your payment in the Razorpay window...</p></>)}
        {status === 'processing' && (<><Loader2 size={48} className="text-gold animate-spin mx-auto mb-4" /><h3 className="text-white text-xl font-display mb-2">Verifying Payment</h3><p className="text-[#A89F8C] text-sm font-sans-hotel">Please wait while we confirm your payment...</p></>)}
        {status === 'success' && (<><CheckCircle2 size={56} className="text-green-400 mx-auto mb-4" /><h3 className="text-white text-xl font-display mb-2">Booking Confirmed!</h3><p className="text-[#A89F8C] text-sm font-sans-hotel">You will receive a confirmation email shortly.</p></>)}
        {status === 'failed' && (<><XCircle size={56} className="text-red-400 mx-auto mb-4" /><h3 className="text-white text-xl font-display mb-2">Payment Failed</h3><p className="text-[#A89F8C] text-sm font-sans-hotel mb-6">Your booking has been saved as pending.</p><button onClick={onClose} className="btn-outline-gold px-6 py-2.5 rounded-lg text-sm">Close</button></>)}
      </div>
    </div>
  );
}
