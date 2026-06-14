'use client';
import { useEffect, useRef, useState } from 'react';

const WORDS = [
  'Every','morning','at','Firdous,','you','wake',
  'to','an','ocean','of','silence.','The',
  'mountains','do','not','speak.','But','they','listen.',
];

export default function WordReveal() {
  const outerRef = useRef(null);
  const [prog,   setProg]   = useState(0);
  const [litIdx, setLitIdx] = useState(-1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    const onScroll = () => {
      const r = outer.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (outer.offsetHeight - window.innerHeight)));
      setProg(p);
      setLitIdx(Math.floor((p / 0.88) * (WORDS.length - 1)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div ref={outerRef} className="relative h-screen">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center
                      bg-[radial-gradient(ellipse_90%_80%_at_80%_50%,rgba(107,26,26,0.55)_0%,rgba(74,14,20,0.25)_100%)]"
                      style={{ backgroundColor: 'rgba(74,14,20,0.35)' }}>

        {/* Inner vignette */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,rgba(32,10,12,0.5)_0%,transparent_70%)]" />

        {/* Ghost altitude number */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-cormorant font-light
                        text-[clamp(18rem,45vw,60rem)] leading-none tracking-[-0.05em] whitespace-nowrap
                        text-transparent pointer-events-none select-none"
          style={{ WebkitTextStroke: '1px rgba(212,160,23,.04)' }}
        >
          3524
        </div>

        {/* Side label */}
        <div className="absolute left-11 top-1/2 font-sans-hotel text-[0.4rem] font-light tracking-[0.5em] uppercase
                        text-[rgba(212,160,23,0.2)] whitespace-nowrap
                        -translate-y-1/2 -rotate-90 origin-center"
        >
          Hotel Firdous · Experience
        </div>

        {/* Reveal text — color driven by litIdx state (kept inline per-word) */}
        <p className="relative z-[2] max-w-[820px] px-[52px] text-center font-cormorant font-light italic
                      text-[clamp(2rem,4.2vw,4.8rem)] leading-[1.58]">
          {WORDS.map((word, i) => (
            <span key={i} className="inline transition-[color,text-shadow] duration-[600ms] ease-in-out"
              style={{
                color:      i <= litIdx ? 'rgba(245,230,211,.95)' : 'rgba(107,26,26,.35)',
                textShadow: i <= litIdx ? '0 0 60px rgba(212,160,23,.25)' : 'none',
              }}
            >
              {word}{i < WORDS.length - 1 ? ' ' : ''}
            </span>
          ))}
        </p>

        {/* Progress bar — width is a dynamic percentage, kept inline */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-[linear-gradient(to_right,var(--fh-maroon,#6B1A1A),var(--fh-gold,#D4A017),#E8B923)]
                     shadow-[0_0_20px_rgba(212,160,23,0.4)] transition-[width] duration-[60ms] linear"
          style={{ width: `${prog * 100}%` }}
        />
      </div>
    </div>
  );
}
