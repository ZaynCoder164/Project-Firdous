'use client';

import { useEffect, useState } from 'react';
import { Star, Check, Trash2, Filter } from 'lucide-react';
import { apiGetReviews } from '../../lib/api';
import LoadingSpinner from '../ui/LoadingSpinner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

async function apiGetAllReviews() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(`${API_URL}/payments/reviews/admin/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.ok ? res.json() : [];
}

async function apiApproveReview(id, approved) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(`${API_URL}/payments/reviews/admin/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id, is_approved: approved }),
  });
  return res.ok;
}

async function apiDeleteReview(id) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(`${API_URL}/payments/reviews/${id}/delete/`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.ok;
}

export default function ReviewsManagement() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    const data = await apiGetAllReviews();
    setReviews(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    setUpdating(id);
    await apiDeleteReview(id);
    setUpdating(null);
    load();
  };

  const filtered = reviews.filter(r => {
    if (filter === 'approved') return r.is_approved;
    if (filter === 'pending') return !r.is_approved;
    return true;
  });

  const stars = (n) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={12} className={i < n ? 'text-gold fill-gold' : 'text-white/20'} />
  ));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Guest Reviews</h2>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#666]" />
          {['all', 'pending', 'approved'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-sans-hotel capitalize transition-all ${filter === f ? 'gold-gradient text-black' : 'border border-gold/20 text-[#A89F8C] hover:border-gold/50'}`}>{f}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <div className="space-y-4">
          {filtered.map(review => (
            <div key={review.id} className={`bg-dark-3 rounded-2xl p-5 border transition-colors ${review.is_approved ? 'border-green-500/20' : 'border-yellow-500/20'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
                    {review.user_name?.[0]?.toUpperCase() || 'G'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-semibold font-sans-hotel text-sm">{review.user_name}</span>
                      <div className="flex gap-0.5">{stars(review.rating)}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-sans-hotel ${review.is_approved ? 'text-green-400 bg-green-400/10' : 'text-yellow-400 bg-yellow-400/10'}`}>
                        {review.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    {review.title && <div className="text-[#D4C9B8] font-semibold text-sm font-sans-hotel mb-1">{review.title}</div>}
                    <p className="text-[#A89F8C] text-sm font-sans-hotel leading-relaxed">{review.comment}</p>
                    <div className="text-[#555] text-xs font-sans-hotel mt-2">{new Date(review.created_at).toLocaleDateString('en-IN')}</div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => handleDelete(review.id)} disabled={updating === review.id} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-20 text-[#666] font-sans-hotel">
              <Star size={48} className="mx-auto mb-4 text-gold/20" />
              <p>No reviews found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
