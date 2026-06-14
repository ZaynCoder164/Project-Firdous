'use client';

import { useState } from 'react';
import { Crown, Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    if (mode === 'login') {
      const result = await signIn(email, password);
      if (result.error) {
        setError(result.error);
      } else {
        const role = result.user?.role;
        if (role === 'super_admin') router.push('/admin');
        else if (role === 'manager') router.push('/manager');
        else router.push('/');
      }
    } else {
      const result = await signUp(email, password, fullName);
      if (result.error) { setError(result.error); } else { setSuccess('Account created! You can now sign in.'); setMode('login'); setPassword(''); }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-dark flex">
      <div className="hidden lg:block lg:w-1/2 relative">
        <img src="https://images.pexels.com/photos/189296/pexels-photo-189296.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
        <div className="absolute bottom-20 left-12 right-12">
          <Crown className="text-gold w-10 h-10 mb-4" />
          <h2 className="text-4xl font-display text-white mb-3">Welcome to<br /><span className="gold-text-gradient">Hotel Firdous</span></h2>
          <p className="text-[#A89F8C] font-sans-hotel leading-relaxed">Where timeless elegance meets contemporary luxury. Sign in to access exclusive member benefits and manage your reservations.</p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 text-[#A89F8C] hover:text-gold transition-colors mb-8 font-sans-hotel text-sm"><ArrowLeft size={16} /> Back to Hotel</Link>
          <div className="lg:hidden flex items-center gap-2 mb-8"><Crown className="text-gold w-7 h-7" /><span className="text-xl font-display tracking-widest gold-text-gradient font-bold">Hotel Firdous</span></div>
          <h1 className="text-3xl font-display text-white mb-2">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="text-[#A89F8C] font-sans-hotel mb-8">{mode === 'login' ? 'Sign in to your account' : 'Join the Hotel Firdous experience'}</p>
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-sans-hotel mb-4">{error}</div>}
          {success && <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm font-sans-hotel mb-4">{success}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="relative"><UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" /><input className="w-full pl-10 pr-4 py-3 rounded-lg text-sm font-sans-hotel" placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} required /></div>
            )}
            <div className="relative"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" /><input type="email" className="w-full pl-10 pr-4 py-3 rounded-lg text-sm font-sans-hotel" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required /></div>
            <div className="relative"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666]" /><input type={showPwd ? 'text' : 'password'} className="w-full pl-10 pr-12 py-3 rounded-lg text-sm font-sans-hotel" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666] hover:text-white" onClick={() => setShowPwd(!showPwd)}>{showPwd ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
            <button type="submit" disabled={loading} className="w-full btn-gold py-3.5 rounded-lg text-sm disabled:opacity-50">{loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}</button>
          </form>
          <p className="text-center mt-6 text-[#A89F8C] font-sans-hotel text-sm">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setSuccess(''); }} className="text-gold hover:underline">{mode === 'login' ? 'Create one' : 'Sign in'}</button>
          </p>
        </div>
      </div>
    </div>
  );
}
