'use client';

import { useState, useRef } from 'react';
import { X, Instagram, Facebook, Mail, ArrowUpRight, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FirdousLogo from '../../images/FH_logo.png';

/* ─── Nav data — Hotel Firdous sections + items with subtext descriptions ─── */
const NAV_SECTIONS = [
  {
    title: 'The Hotel',
    items: [
      { label: 'Our Story',      sub: 'since 1985',        path: '/' },
      { label: 'Location',       sub: 'Leh, Ladakh',       anchor: '#contact' },
      { label: 'Sustainability', sub: 'responsible travel', path: '/' },
      { label: 'Awards',         sub: 'recognized excellence', path: '/' },
    ],
  },
  {
    title: 'Rooms & Suites',
    items: [
      { label: 'Deluxe Room',   sub: 'mountain panorama',   path: '/rooms' },
      { label: 'Super Deluxe',  sub: 'valley views',         path: '/rooms' },
      { label: 'The Suite',     sub: 'firdous finest',       path: '/rooms' },
      { label: 'Family Room',   sub: 'space for all',        path: '/rooms' },
    ],
  },
  {
    title: 'Dining',
    items: [
      { label: 'Restaurant',    sub: 'himalayan cuisine',    anchor: '#contact' },
      { label: 'Room Service',  sub: 'in-room dining',       anchor: '#contact' },
      { label: 'Breakfast',     sub: 'our morning ritual',   anchor: '#contact' },
    ],
  },
  {
    title: 'Experiences',
    items: [
      { label: 'Trekking',       sub: 'the high altitude trails', anchor: '#experiences' },
      { label: 'Cultural Tours', sub: 'explore ladakh',           anchor: '#experiences' },
      { label: 'Wellness',       sub: 'body & soul',              anchor: '#experiences' },
      { label: 'Photography',    sub: 'capture the light',        anchor: '#experiences' },
    ],
  },
  {
    title: 'Gallery',
    items: [
      { label: 'The Hotel', sub: 'our spaces',      anchor: '#gallery' },
      { label: 'Rooms',     sub: 'your retreat',    anchor: '#gallery' },
      { label: 'Dining',    sub: 'taste & flavor',  anchor: '#gallery' },
      { label: 'Ladakh',    sub: 'the land beyond', anchor: '#gallery' },
    ],
  },
];

const SIDE_ITEMS = [
  { label: 'Hotel Policies', path: '/' },
  { label: 'FAQ',            path: '/' },
  { label: 'Contact',        anchor: '#contact' },
  { label: 'Reviews',        anchor: '#testimonials' },
  { label: 'Careers',        path: '/' },
];

/* ─── Diagonal arrow SVG (exact Casa Angelina oArrow path) ─── */
function OArrow({ size = 12, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 15.7 15.7"
      width={size} height={size}
      className={className}
    >
      <path d="M14.29,0.62c-0.1-0.24-0.3-0.44-0.54-0.54C13.62,0.03,13.47,0,13.33,0H4.13C3.58,0,3.13,0.45,3.13,1
        s0.45,1,1,1h6.81L0.29,11.63c-0.39,0.39-0.39,1.02,0,1.41c0.19,0.2,0.45,0.29,0.71,0.29s0.51-0.1,0.71-0.29
        l9.63-9.64v6.81c0,0.55,0.45,1,1,1s1-0.45,1-1V1.38C14.33,1.13,14.34,0.85,14.29,0.62z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ─── Single nav item with hover subtext reveal ─── */
function NavItem({ item, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex items-start justify-between w-full py-2 text-left"
    >
      <span
        className={`font-display text-white/75 group-hover:text-white transition-[color,font-style] duration-200
                    text-[clamp(1rem,2.2vw,1.5rem)] ${hovered ? 'italic' : 'not-italic'}`}
      >
        {item.label}
      </span>
      <span
        className={`flex items-center gap-1.5 overflow-hidden transition-[max-width,opacity] duration-[350ms] ease-in-out
                    ${hovered ? 'max-w-[240px] opacity-100' : 'max-w-0 opacity-0'}`}
      >
        <span className="font-cormorant text-white/40 italic text-xs whitespace-nowrap pl-2">
          {item.sub}
        </span>
        <OArrow size={9} className="text-white/40 flex-shrink-0" />
      </span>
    </button>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { profile, signOut }    = useAuth();
  const router                  = useRouter();

  const handleSignOut = async () => { await signOut(); router.push('/'); };

  const goTo = (item) => {
    setMenuOpen(false);
    if (item.path)   { router.push(item.path); return; }
    if (item.anchor) {
      const scroll = () => document.querySelector(item.anchor)?.scrollIntoView({ behavior: 'smooth' });
      if (item.path === '/' || !item.path) { scroll(); } else { router.push('/'); setTimeout(scroll, 350); }
    }
  };

  return (
    <>
      {/* ══════════════════════════════════════════════
          MINIMAL TRANSPARENT FIXED HEADER
          Exactly like Casa Angelina — no background,
          just the 3 animated lines + right pill buttons
          ══════════════════════════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        <div className="flex items-center justify-between px-7 lg:px-12 py-5 pointer-events-auto">

          {/* ── Left: hamburger lines (3 lines, different widths, animated) ── */}
          <button
            id="mainMenuController"
            onClick={() => setMenuOpen(true)}
            className="flex flex-col gap-[7px] cursor-pointer group"
            aria-label="Open menu"
          >
            <span className="block h-px bg-white transition-all duration-700 ease-in-out w-7 group-hover:w-9" />
            <span className="block h-px bg-white transition-all duration-700 ease-in-out w-5 group-hover:w-7" />
            <span className="block h-px bg-white transition-all duration-700 ease-in-out w-6 group-hover:w-5" />
          </button>

          {/* ── Right: pill buttons + social circles + book now ── */}
          <div className="flex items-center gap-2.5">

            {/* "firdous letters" pill — newsletter/contact */}
            <button
              onClick={() => { setMenuOpen(false); document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="hidden lg:flex items-center rounded-full border border-white/50 text-white/80 hover:text-white font-sans-hotel text-[0.58rem] tracking-[0.15em] uppercase px-4 py-[6px] hover:border-white transition-all duration-300"
            >
              firdous letters
            </button>

            {/* Instagram circle */}
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
              className="relative w-[30px] h-[30px] flex items-center justify-center hover:opacity-80 transition-opacity">
              <svg viewBox="0 0 30 30" className="absolute inset-0 w-full h-full">
                <circle cx="15" cy="15" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
              </svg>
              <Instagram size={11} strokeWidth={1.5} className="text-white relative z-10" />
            </a>

            {/* Facebook circle */}
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
              className="relative w-[30px] h-[30px] flex items-center justify-center hover:opacity-80 transition-opacity">
              <svg viewBox="0 0 30 30" className="absolute inset-0 w-full h-full">
                <circle cx="15" cy="15" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
              </svg>
              <Facebook size={11} strokeWidth={1.5} className="text-white relative z-10" />
            </a>

            {/* Email circle — desktop only */}
            <a href="mailto:firdoushotel@gmail.com"
              className="hidden sm:flex relative w-[30px] h-[30px] items-center justify-center hover:opacity-80 transition-opacity">
              <svg viewBox="0 0 30 30" className="absolute inset-0 w-full h-full">
                <circle cx="15" cy="15" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
              </svg>
              <Mail size={11} strokeWidth={1.5} className="text-white relative z-10" />
            </a>

            {/* Book Now — solid white pill (primary CTA) */}
            <button
              onClick={() => router.push('/rooms')}
              className="flex items-center gap-1.5 rounded-full bg-white text-[#2B2B2B] font-sans-hotel text-[0.58rem] tracking-[0.15em] uppercase font-semibold px-5 py-[7px] hover:bg-white/90 transition-all duration-300 shadow-sm"
            >
              book now
              <OArrow size={9} className="text-[#2B2B2B]" />
            </button>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════
          FULL-SCREEN NAV OVERLAY
          Multi-column structure — exact Casa Angelina clone
          ══════════════════════════════════════════════ */}
      <nav
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[200] transition-all duration-700 ease-in-out ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Background: dark overlay + subtle image */}
        <div className="absolute inset-0 bg-[#0D0D0D]" />
        <div className="absolute inset-0 opacity-10 bg-cover bg-center bg-[url('/images/rest6.jpg')]" />

        {/* Nav inner wrapper */}
        <div className="relative h-full flex flex-col">

          {/* ── Top bar: close + logo ── */}
          <div className="flex items-center justify-between px-8 lg:px-14 py-6">
            {/* Logo inside overlay */}
            <a href="/" onClick={(e) => { e.preventDefault(); setMenuOpen(false); router.push('/'); }}>
              <img
                src={FirdousLogo.src}
                alt="Hotel Firdous"
                className="h-10 object-contain"
                className="brightness-0 invert"
              />
            </a>

            {/* Close button with animated X */}
            <button
              onClick={() => setMenuOpen(false)}
              className="relative w-10 h-10 flex items-center justify-center group"
              aria-label="Close menu"
            >
              <svg viewBox="0 0 40 40" className="w-full h-full">
                <circle cx="20" cy="20" r="19" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8"
                  className="group-hover:stroke-white/60 transition-colors duration-300" />
              </svg>
              <X size={13} strokeWidth={1.5} className="text-white/60 group-hover:text-white transition-colors absolute" />
            </button>
          </div>

          {/* ── Main nav content: columns + side items ── */}
          <div className="flex-1 flex overflow-hidden">

            {/* ── Side items: small links on the left ── */}
            <div className="hidden lg:flex flex-col justify-end px-14 pb-12 gap-4 w-52 flex-shrink-0">
              {SIDE_ITEMS.map(item => (
                <button
                  key={item.label}
                  onClick={() => goTo(item)}
                  className="font-sans-hotel text-white/30 hover:text-white/70 text-[0.58rem] tracking-[0.25em] uppercase text-left transition-colors duration-200"
                >
                  {item.label}
                </button>
              ))}
              {profile && (
                <button
                  onClick={handleSignOut}
                  className="font-sans-hotel text-white/25 hover:text-red-400 text-[0.58rem] tracking-[0.25em] uppercase text-left transition-colors flex items-center gap-1.5 mt-4"
                >
                  <LogOut size={10} /> Sign Out
                </button>
              )}
            </div>

            {/* ── Main nav sections (horizontally scrollable columns) ── */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden px-8 lg:px-0">
              <div
                className="flex gap-10 lg:gap-16 h-full items-start pt-8 pb-6 lg:pb-10 min-w-max pr-12"
              >
                {NAV_SECTIONS.map(section => (
                  <div key={section.title} className="flex flex-col gap-1 min-w-[200px]">
                    {/* Section title */}
                    <div className="font-sans-hotel text-white/25 text-[0.55rem] tracking-[0.35em] uppercase mb-4">
                      {section.title}
                    </div>
                    {/* Section items */}
                    {section.items.map(item => (
                      <NavItem
                        key={item.label}
                        item={item}
                        onClick={() => goTo(item)}
                      />
                    ))}
                  </div>
                ))}

                {/* Auth column */}
                {!profile && (
                  <div className="flex flex-col gap-1 min-w-[180px]">
                    <div className="font-sans-hotel text-white/25 text-[0.55rem] tracking-[0.35em] uppercase mb-4">
                      Account
                    </div>
                    <NavItem
                      item={{ label: 'Sign In', sub: 'welcome back', path: '/login' }}
                      onClick={() => goTo({ path: '/login' })}
                    />
                    <NavItem
                      item={{ label: 'Register', sub: 'create account', path: '/register' }}
                      onClick={() => goTo({ path: '/register' })}
                    />
                  </div>
                )}
                {profile && (profile.role === 'super_admin' || profile.role === 'manager') && (
                  <div className="flex flex-col gap-1 min-w-[180px]">
                    <div className="font-sans-hotel text-white/25 text-[0.55rem] tracking-[0.35em] uppercase mb-4">
                      Admin
                    </div>
                    <NavItem
                      item={{ label: 'Dashboard', sub: 'manage hotel', path: profile.role === 'super_admin' ? '/admin' : '/manager' }}
                      onClick={() => goTo({ path: profile.role === 'super_admin' ? '/admin' : '/manager' })}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Bottom bar: social + contact info ── */}
          <div className="border-t border-white/8 px-8 lg:px-14 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="font-sans-hotel text-white/30 hover:text-white text-[0.58rem] tracking-[0.2em] uppercase transition-colors">
                Instagram
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="font-sans-hotel text-white/30 hover:text-white text-[0.58rem] tracking-[0.2em] uppercase transition-colors">
                Facebook
              </a>
              <a href="mailto:firdoushotel@gmail.com"
                className="font-sans-hotel text-white/30 hover:text-white text-[0.58rem] tracking-[0.2em] uppercase transition-colors">
                Email
              </a>
            </div>
            <p className="font-sans-hotel text-white/20 text-[0.57rem] tracking-[0.18em]">
              Near Pologround, Leh, Ladakh — 194101
            </p>
          </div>
        </div>
      </nav>
    </>
  );
}
