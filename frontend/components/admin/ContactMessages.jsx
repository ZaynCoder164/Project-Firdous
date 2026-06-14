'use client';

import { useEffect, useState } from 'react';
import { Mail, Filter, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { apiGetContacts, apiUpdateContact } from '../../lib/api';
import LoadingSpinner from '../ui/LoadingSpinner';

const STATUS_CONFIG = {
  new: { label: 'New', cls: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  replied: { label: 'Replied', cls: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  closed: { label: 'Closed', cls: 'text-gray-400 bg-gray-400/10 border-gray-400/20' },
};

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    const data = await apiGetContacts();
    setMessages(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    await apiUpdateContact(id, { status });
    setUpdating(null);
    load();
  };

  const filtered = messages.filter(m => filter === 'all' || m.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display text-white">Contact Messages</h2>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#666]" />
          {['all', 'new', 'replied', 'closed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-sans-hotel capitalize transition-all ${filter === f ? 'gold-gradient text-black' : 'border border-gold/20 text-[#A89F8C] hover:border-gold/50'}`}>{f}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div> : (
        <div className="space-y-3">
          {filtered.map(msg => {
            const sc = STATUS_CONFIG[msg.status] || STATUS_CONFIG.new;
            const isOpen = expanded === msg.id;
            return (
              <div key={msg.id} className="bg-dark-3 rounded-2xl border border-white/5 hover:border-gold/10 transition-colors overflow-hidden">
                <button className="w-full p-5 text-left" onClick={() => setExpanded(isOpen ? null : msg.id)}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
                        {msg.name?.[0]?.toUpperCase() || 'G'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold font-sans-hotel text-sm">{msg.name}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-sans-hotel ${sc.cls}`}>{sc.label}</span>
                        </div>
                        <div className="text-[#A89F8C] text-xs font-sans-hotel truncate">{msg.email}</div>
                        <div className="text-[#666] text-xs font-sans-hotel truncate mt-0.5">{msg.subject}</div>
                      </div>
                    </div>
                    <div className="text-[#555] text-xs font-sans-hotel flex-shrink-0">
                      {new Date(msg.created_at).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 border-t border-white/5 pt-4">
                    <p className="text-[#A89F8C] text-sm font-sans-hotel leading-relaxed mb-4">{msg.message}</p>
                    {msg.phone && <p className="text-[#666] text-xs font-sans-hotel mb-4">Phone: {msg.phone}</p>}
                    <div className="flex gap-2">
                      {msg.status !== 'replied' && (
                        <button onClick={() => updateStatus(msg.id, 'replied')} disabled={updating === msg.id} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors font-sans-hotel disabled:opacity-50">
                          <CheckCircle size={13} /> Mark Replied
                        </button>
                      )}
                      {msg.status !== 'closed' && (
                        <button onClick={() => updateStatus(msg.id, 'closed')} disabled={updating === msg.id} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 transition-colors font-sans-hotel disabled:opacity-50">
                          <XCircle size={13} /> Close
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-20 text-[#666] font-sans-hotel">
              <MessageSquare size={48} className="mx-auto mb-4 text-gold/20" />
              <p>No messages found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
