'use client';
import { useEffect, useRef, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

export default function GalleriesSection() {
  const placeholderRef = useRef(null);
  const trackRef       = useRef(null);
  const idxRef         = useRef(0);
  const busyRef        = useRef(false);
  const lockedRef      = useRef(false);
  const [photos,    setPhotos]    = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [showing,   setShowing]   = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/media/?category=gallery`)
      .then(r => r.json())
      .then(data => setPhotos(Array.isArray(data) ? data : (data.results || [])))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (photos.length === 0) return;
    const ph = placeholderRef.current;

    /* ── Lock: freeze the body so the page cannot scroll at all ── */
    const lock = (fromBottom = false) => {
      if (lockedRef.current) return;
      const sy = window.scrollY;
      // Set the correct starting photo
      const startIdx = fromBottom ? photos.length - 1 : 0;
      idxRef.current = startIdx;
      setActiveIdx(startIdx);
      setShowing(true);
      lockedRef.current = true;
      // position:fixed on body is the only 100% reliable scroll freeze
      document.body.style.cssText =
        `position:fixed;top:-${sy}px;left:0;right:0;width:100%;overflow:hidden`;
    };

    /* ── Unlock: restore body, jump to correct page position ── */
    const unlock = (exitY) => {
      if (!lockedRef.current) return;
      lockedRef.current = false;
      setShowing(false);
      document.body.style.cssText = '';
      window.scrollTo({ top: exitY, behavior: 'instant' });
    };

    /* ── Detect when page scroll enters the placeholder zone ── */
    const onScroll = () => {
      if (lockedRef.current) return;
      const sy  = window.scrollY;
      const top = ph.offsetTop;
      const bot = top + ph.offsetHeight - window.innerHeight;
      if (sy >= top && sy <= bot) {
        lock(sy > (top + bot) / 2); // entering from bottom → start at last photo
      }
    };

    /* ── Wheel: advance photo or unlock at boundary ── */
    const onWheel = (e) => {
      if (!lockedRef.current) return;
      const dir = e.deltaY > 0 ? 1 : -1;

      if (dir > 0 && idxRef.current >= photos.length - 1) {
        unlock(ph.offsetTop + ph.offsetHeight - window.innerHeight + 2);
        return;
      }
      if (dir < 0 && idxRef.current <= 0) {
        unlock(ph.offsetTop - 2);
        return;
      }

      e.preventDefault();
      if (!busyRef.current) {
        busyRef.current = true;
        idxRef.current += dir;
        setActiveIdx(idxRef.current);
        setTimeout(() => { busyRef.current = false; }, 620);
      }
    };

    /* ── Touch ── */
    let ty0 = 0;
    const onTouchStart = (e) => { ty0 = e.touches[0].clientY; };
    const onTouchMove  = (e) => {
      if (!lockedRef.current) return;
      const dy  = ty0 - e.touches[0].clientY;
      const dir = dy > 40 ? 1 : dy < -40 ? -1 : 0;
      if (!dir) return;
      ty0 = e.touches[0].clientY;
      if (dir > 0 && idxRef.current >= photos.length - 1) {
        unlock(ph.offsetTop + ph.offsetHeight - window.innerHeight + 2); return;
      }
      if (dir < 0 && idxRef.current <= 0) {
        unlock(ph.offsetTop - 2); return;
      }
      e.preventDefault();
      if (!busyRef.current) {
        busyRef.current = true;
        idxRef.current += dir;
        setActiveIdx(idxRef.current);
        setTimeout(() => { busyRef.current = false; }, 620);
      }
    };

    window.addEventListener('scroll',     onScroll,     { passive: true  });
    window.addEventListener('wheel',      onWheel,      { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true  });
    window.addEventListener('touchmove',  onTouchMove,  { passive: false });

    return () => {
      if (lockedRef.current) { document.body.style.cssText = ''; lockedRef.current = false; }
      window.removeEventListener('scroll',     onScroll);
      window.removeEventListener('wheel',      onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove',  onTouchMove);
    };
  }, [photos]);

  /* ── Animate track on photo change ── */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const center = (window.innerWidth - 480) / 2;
    track.style.transition = 'transform 0.65s cubic-bezier(0.16,1,.3,1)';
    track.style.transform  = `translateX(${center - activeIdx * 500}px)`;
  }, [activeIdx]);

  if (photos.length === 0) return null;

  return (
    <>
      {/* Placeholder — occupies scroll space in the document (100vh per photo) */}
      <div ref={placeholderRef} style={{ height: `${photos.length * 100}vh` }} />

      {/* Fixed gallery overlay — visible only while locked */}
      <div
        className="fixed inset-0 overflow-hidden bg-[var(--fh-bg3,#1C0B0D)]"
        style={{
          zIndex:        showing ? 90 : -1,
          opacity:       showing ? 1  : 0,
          pointerEvents: showing ? 'auto' : 'none',
          transition:    'opacity 0.25s ease',
        }}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none
                        bg-[radial-gradient(ellipse_55%_60%_at_50%_55%,rgba(74,14,20,0.35)_0%,transparent_65%)]" />

        {/* Header */}
        <div className="absolute top-9 left-[52px] z-10">
          <p className="font-sans-hotel text-[0.44rem] tracking-[0.5em] uppercase text-[var(--fh-gold,#D4A017)]">
            Our Gallery
          </p>
        </div>
        <div className="absolute top-9 right-[52px] z-10 font-sans-hotel text-[0.44rem] tracking-[0.36em] text-[rgba(212,160,23,0.45)]">
          {String(activeIdx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </div>

        {/* "Scroll to continue" hint at last photo */}
        <div className={`absolute bottom-20 left-1/2 -translate-x-1/2 z-10 font-sans-hotel text-[0.4rem]
                         tracking-[0.4em] uppercase text-[rgba(212,160,23,0.4)] transition-opacity duration-500
                         ${activeIdx === photos.length - 1 ? 'opacity-100' : 'opacity-0'}`}>
          Scroll to continue ↓
        </div>

        {/* Card track */}
        <div
          ref={trackRef}
          className="absolute top-0 left-0 h-full flex items-center"
          style={{ gap: '20px' }}
        >
          {photos.map((photo, i) => {
            const dist     = i - activeIdx;
            const isActive = i === activeIdx;
            const scale    = isActive ? 1 : Math.max(0.82, 1 - Math.abs(dist) * 0.07);
            const opacity  = Math.max(0.3, 1 - Math.abs(dist) * 0.22);

            return (
              <div
                key={photo.id}
                className="flex-shrink-0 relative overflow-hidden"
                style={{
                  width:      '480px',
                  height:     isActive ? '76vh' : '62vh',
                  transform:  `scale(${scale})`,
                  opacity,
                  transition: 'transform 0.6s cubic-bezier(0.16,1,.3,1), opacity 0.6s ease, height 0.6s cubic-bezier(0.16,1,.3,1)',
                }}
              >
                <img
                  src={photo.image_url}
                  alt={photo.caption || `Photo ${i + 1}`}
                  className="w-full h-full object-cover"
                  style={{ transform: isActive ? 'scale(1)' : 'scale(1.06)', transition: 'transform 0.7s ease' }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,5,6,0.82)_0%,transparent_50%)]" />

                {/* Caption label */}
                <div className={`absolute bottom-7 left-7 right-7 transition-all duration-500
                                 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
                  <p className="font-cormorant font-light text-[3rem] leading-none text-[rgba(245,230,211,0.92)]">
                    {photo.caption || `No. ${String(i + 1).padStart(2, '0')}`}
                  </p>
                </div>

                <div className={`absolute inset-0 border transition-all duration-500
                                 ${isActive ? 'border-[rgba(212,160,23,0.22)]' : 'border-transparent'}`} />
              </div>
            );
          })}
        </div>

        {/* Dot strip */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {photos.map((_, i) => (
            <span key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width:           i === activeIdx ? 22 : 5,
                height:          5,
                backgroundColor: i === activeIdx ? 'rgba(212,160,23,0.9)' : 'rgba(255,255,255,0.18)',
              }}
            />
          ))}
        </div>

        {/* Edge vignettes */}
        <div className="absolute inset-y-0 left-0 w-32 pointer-events-none z-[2]
                        bg-[linear-gradient(to_right,var(--fh-bg3,#1C0B0D),transparent)]" />
        <div className="absolute inset-y-0 right-0 w-32 pointer-events-none z-[2]
                        bg-[linear-gradient(to_left,var(--fh-bg3,#1C0B0D),transparent)]" />
      </div>
    </>
  );
}
