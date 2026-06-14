'use client';
import { useEffect, useRef, useState } from 'react';

export default function KineticSection() {
  const outerRef = useRef(null);
  const ghostRef = useRef(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const outer = outerRef.current;
    const ghost = ghostRef.current;
    if (!outer || !ghost) return;

    const onScroll = () => {
      const r = outer.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (outer.offsetHeight - window.innerHeight)));
      // Scroll-driven translateX — must stay inline
      ghost.style.transform = `translateY(-50%) translateX(${(0.5 - p) * 88}vw)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.06 });
    io.observe(outer);

    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);

  const ease = 'cubic-bezier(0.16,1,.3,1)';

  return (
    <div ref={outerRef} className="relative h-screen">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-between
                      bg-[radial-gradient(ellipse_90%_80%_at_80%_50%,rgba(107,26,26,0.55)_0%,rgba(74,14,20,0.25)_100%)]"
                      style={{ backgroundColor: 'rgba(74,14,20,0.35)' }}>

        {/* Depth vignette */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_70%_at_75%_50%,rgba(28,8,10,0.9)_0%,transparent_65%)]" />

        {/* Ghost FIRDOUS text — translateX set imperatively via ghostRef.style.transform */}
        <div ref={ghostRef}
          className="absolute top-1/2 left-0 whitespace-nowrap font-cormorant font-light leading-none tracking-[-0.025em]
                     text-transparent pointer-events-none select-none will-change-transform
                     text-[clamp(12rem,32vw,42rem)]"
          style={{
            WebkitTextStroke: '1px rgba(212,160,23,.07)',
            transform: 'translateY(-50%) translateX(35vw)',
          }}
        >
          FIRDOUS
        </div>

        {/* Left: text content */}
        <div className="relative z-[2] pl-[9vw] flex-none max-w-[48vw]">
          <p
            className="font-sans-hotel text-sm font-semibold tracking-[0.58em] uppercase text-[var(--fh-gold,#D4A017)] mb-[26px]
                       transition-[opacity,transform] duration-[900ms]"
            style={{
              opacity: vis ? 1 : 0,
              transform: vis ? 'none' : 'translateX(-18px)',
              transitionTimingFunction: ease,
            }}
          >
            The Hotel
          </p>

          <h2 className="font-cormorant font-light text-[clamp(2.6rem,4.8vw,5.6rem)] leading-[1.12] text-[var(--fh-pale,#F5E6D3)]">
            {[
              { text: 'A Sanctuary', delay: 0   },
              { text: 'Above the',  delay: 120  },
              { text: 'Clouds.',    delay: 240  },
            ].map(({ text, delay }) => (
              <span key={text} className="block overflow-hidden">
                <span
                  className="block transition-transform duration-[1200ms]"
                  style={{ transform: vis ? 'translateY(0)' : 'translateY(100%)', transitionTimingFunction: ease, transitionDelay: `${delay}ms` }}
                >
                  {text}
                </span>
              </span>
            ))}
          </h2>

          <div
            className="h-px my-7 bg-[linear-gradient(to_right,var(--fh-gold,#D4A017),var(--fh-maroon-l,#8B2635),rgba(212,160,23,0.1))] transition-[width] duration-[1400ms] ease-in-out delay-200"
            style={{ width: vis ? 56 : 0 }}
          />

          <p
            className="font-cormorant text-xl font-bold italic leading-[2.1] text-white max-w-[400px]
                       transition-[opacity,transform] duration-[1000ms] delay-[350ms]"
            style={{
              opacity: vis ? 1 : 0,
              transform: vis ? 'none' : 'translateY(14px)',
              transitionTimingFunction: ease,
            }}
          >
            Perched at 3,524 metres in the heart of Leh, Hotel Firdous offers four
            suites that frame faces of the Himalayas. Mornings begin with
            silence and end with a sky so clear the Milky Way casts shadows.
          </p>

          <div
            className="flex items-center gap-3 mt-8 transition-opacity duration-[1000ms] delay-[550ms]"
            style={{ opacity: vis ? 1 : 0, transitionTimingFunction: ease }}
          >
            <span
              className="font-cormorant font-light text-[2rem] bg-[linear-gradient(135deg,#E8B923,#D4A017,#8B2635)]
                         bg-clip-text text-transparent [-webkit-background-clip:text] [-webkit-text-fill-color:transparent]"
            >
              3524
            </span>
            <span className="font-sans-hotel text-[0.4rem] font-light tracking-[0.44em] uppercase text-[rgba(212,160,23,0.28)]">
              m elevation
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
