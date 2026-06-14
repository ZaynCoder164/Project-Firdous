'use client';
import { useEffect, useState } from 'react';

import Navbar           from '../components/home/Navbar';
import Loader           from '../components/home/Loader';
import Hero             from '../components/home/Hero';
import KineticSection   from '../components/home/KineticSection';
import RoomsHorizontal  from '../components/home/RoomsHorizontal';
import MarqueeStrip     from '../components/home/MarqueeStrip';
import WordReveal       from '../components/home/WordReveal';
import GalleriesSection from '../components/home/GalleriesSection';
import Reviews          from '../components/home/Reviews';
import Footer           from '../components/home/Footer';

export default function HomePage() {
  const [heroReady, setHeroReady] = useState(false);

  /* ── Custom cursor + scroll progress bar ── */
  useEffect(() => {
    /* inject cursor elements */
    const dot  = Object.assign(document.createElement('div'), { id: 'fh-dot'  });
    const ring = Object.assign(document.createElement('div'), { id: 'fh-ring' });
    const ctxt = Object.assign(document.createElement('div'), { id: 'fh-ctxt' });
    const bar  = Object.assign(document.createElement('div'), { id: 'fh-spbar' });
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.appendChild(ctxt);
    document.body.appendChild(bar);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let raf;

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const loop = () => {
      rx += (mx - rx) * 0.1;
      ry += (my - ry) * 0.1;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    loop();

    const onScroll = () => {
      const s  = document.documentElement.scrollTop || document.body.scrollTop;
      const h  = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${h > 0 ? (s / h) * 100 : 0}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      dot.remove();
      ring.remove();
      ctxt.remove();
      bar.remove();
    };
  }, []);

  return (
    <div className="firdous-theme">

      {/* Scroll progress bar */}
      {/* (injected via useEffect above) */}

      {/* Loader — fixed overlay, calls onComplete when done */}
      <Loader onComplete={() => setHeroReady(true)} />

      {/* Sticky transparent nav */}
      <Navbar />

      {/* Hero — entrance fires when heroReady becomes true */}
      <Hero ready={heroReady} />

      {/* Kinetic about section with drifting FIRDOUS ghost */}
      <KineticSection />

      {/* Marquee divider */}
      <MarqueeStrip />

      {/* Horizontal room scroll */}
      <RoomsHorizontal />

      {/* Word-by-word quote reveal */}
      <WordReveal />

      {/* Horizontal photo gallery strip */}
      <GalleriesSection />

      {/* Approved guest reviews */}
      <Reviews />

      {/* Footer — cream brand panel + dark bottom strip */}
      <Footer />

    </div>
  );
}
