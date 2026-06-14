'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Footer() {
  const outerRef = useRef(null);
  const [vis, setVis] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ease = 'cubic-bezier(0.16,1,.3,1)';

  const colHead = (text) => (
    <h5 className="font-sans-hotel text-[0.44rem] font-light tracking-[0.5em] uppercase text-[var(--fh-maroon,#6B1A1A)] mb-5">
      {text}
    </h5>
  );

  const colLink = (label, href, onClick) => (
    <li key={label} className="list-none">
      <a
        href={href || '#'}
        onClick={onClick}
        className="font-sans-hotel text-[0.74rem] font-light text-[rgba(26,10,10,0.42)]
                   hover:text-[var(--fh-maroon,#6B1A1A)] transition-colors duration-300
                   block no-underline leading-loose"
      >
        {label}
      </a>
    </li>
  );

  return (
    <footer className="bg-[var(--fh-cream,#F8EEE0)] overflow-hidden">

      {/* Brand hero panel */}
      <div ref={outerRef}
        className="relative overflow-hidden border-b border-[rgba(26,10,10,0.09)]
                   px-[clamp(24px,5vw,72px)] pt-[clamp(52px,8vh,100px)] pb-[52px]">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_80%_at_88%_40%,rgba(107,26,26,0.06)_0%,transparent_65%)]" />

        <div className="relative z-10 overflow-hidden">
          <span className="block overflow-hidden ml-[2vw]">
            <span
              className="block font-cormorant font-light text-[clamp(4rem,10.5vw,14rem)] leading-[0.88] tracking-[-0.015em] text-[var(--fh-ctext,#1A0A0A)]"
              style={{ transform: vis ? 'translateY(0)' : 'translateY(105%)', transition: `transform 1.3s ${ease}` }}
            >
              Hotel
            </span>
          </span>
          <span className="block overflow-hidden">
            <span
              className="block font-cormorant font-light italic text-[clamp(5rem,13vw,18rem)] leading-[0.88] tracking-[-0.015em] text-[var(--fh-maroon,#6B1A1A)]"
              style={{ transform: vis ? 'translateY(0)' : 'translateY(105%)', transition: `transform 1.3s ${ease} 0.12s` }}
            >
              Firdous
            </span>
          </span>
        </div>

        <div className="relative z-10 flex items-center gap-4 mt-7">
          <div
            className="h-px bg-[linear-gradient(to_right,var(--fh-maroon,#6B1A1A),var(--fh-gold,#D4A017))] transition-[width] duration-[1500ms] ease-in-out delay-[350ms]"
            style={{ width: vis ? 52 : 0 }}
          />
          <span className="font-sans-hotel text-[0.48rem] font-light tracking-[0.5em] uppercase text-[var(--fh-cmid,#8C5A5A)]">
            Leh · Ladakh · 3,524 m
          </span>
        </div>
      </div>

      {/* 4-column grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] border-t border-[rgba(26,10,10,0.07)]">

        <div className="p-[clamp(28px,4vw,52px)] border-r border-[rgba(26,10,10,0.07)]">
          {colHead('About')}
          <p className="font-sans-hotel text-[0.78rem] font-light leading-[1.88] text-[rgba(26,10,10,0.45)] max-w-[280px]">
            A sanctuary above the clouds. Seven suites, infinite sky, and the silence of
            3,524 metres — Hotel Firdous is Ladakh's most intimate retreat.
          </p>
        </div>

        <div className="p-[clamp(28px,4vw,52px)] border-r border-[rgba(26,10,10,0.07)]">
          {colHead('Navigate')}
          <ul className="p-0 m-0">
            {colLink('Suites',      '#rooms')}
            {colLink('Experiences', '#experiences')}
            {colLink('Gallery',     '#gallery')}
            {colLink('Contact',     '#contact')}
          </ul>
        </div>

        <div className="p-[clamp(28px,4vw,52px)] border-r border-[rgba(26,10,10,0.07)]">
          {colHead('Contact')}
          <ul className="p-0 m-0">
            {colLink('+91 6005564775', 'tel:+916005564775')}
            {colLink('+91 9906984861', 'tel:+919906984861')}
            {colLink('firdoushotel@gmail.com', 'mailto:firdoushotel@gmail.com')}
            {colLink('Near Pologround, Leh — 194101', null)}
          </ul>
        </div>

        <div className="p-[clamp(28px,4vw,52px)]">
          {colHead('Follow')}
          <ul className="p-0 m-0">
            {colLink('Instagram', 'https://instagram.com', e => e.preventDefault())}
            {colLink('Facebook',  'https://facebook.com',  e => e.preventDefault())}
            {colLink('TripAdvisor', '#')}
          </ul>
        </div>
      </div>

      {/* Dark bottom strip */}
      <div className="flex items-center justify-between flex-wrap gap-4
                      bg-[linear-gradient(135deg,var(--fh-bg,#0A0506),var(--fh-bg2,#140809))]
                      px-[clamp(24px,5vw,52px)] py-5
                      border-t border-[rgba(212,160,23,0.15)]">

        <p className="font-sans-hotel text-[0.44rem] font-extralight tracking-[0.22em] text-[rgba(245,230,211,0.25)]">
          © 2025 Hotel Firdous. All rights reserved.
        </p>

        <div className="flex gap-5">
          {['Privacy', 'Terms', 'Cancellation'].map(t => (
            <a key={t} href="#" onClick={e => e.preventDefault()}
              className="font-sans-hotel text-[0.42rem] font-extralight tracking-[0.18em]
                         text-[rgba(245,230,211,0.25)] no-underline transition-colors duration-300
                         hover:text-[var(--fh-gold,#D4A017)]">
              {t}
            </a>
          ))}
        </div>

        <button
          onClick={() => router.push('/rooms')}
          className="font-sans-hotel text-[0.48rem] font-light tracking-[0.2em] uppercase
                     px-[26px] py-[9px] border border-[rgba(212,160,23,0.45)]
                     text-[var(--fh-gold-b,#E8B923)] bg-transparent cursor-pointer
                     transition-all duration-[350ms]
                     hover:bg-[var(--fh-gold,#D4A017)] hover:text-[var(--fh-bg,#0A0506)] hover:border-[var(--fh-gold,#D4A017)]"
        >
          Book Your Stay
        </button>
      </div>
    </footer>
  );
}
