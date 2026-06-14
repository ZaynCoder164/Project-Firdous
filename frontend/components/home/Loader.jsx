'use client';
import { useEffect, useState } from 'react';

export default function Loader({ onComplete }) {
  const [count, setCount] = useState(0);
  const [barW,  setBarW]  = useState(0);
  const [gone,  setGone]  = useState(false);

  useEffect(() => {
    const target = 3524;
    const inc    = target / (1400 / 16);
    let current  = 0;

    setTimeout(() => setBarW(100), 80);

    const id = setInterval(() => {
      current = Math.min(current + inc, target);
      setCount(Math.round(current));
      if (current >= target) {
        clearInterval(id);
        setTimeout(() => {
          setGone(true);
          setTimeout(() => onComplete?.(), 1100);
        }, 500);
      }
    }, 16);

    return () => clearInterval(id);
  }, []);

  return (
    <div className={`fixed inset-0 z-[7000] flex flex-col items-center justify-center gap-2.5
                     bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(107,26,26,0.15)_0%,transparent_70%),var(--fh-bg,#0A0506)]
                     transition-opacity duration-[1100ms] ease-in-out delay-100
                     ${gone ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}>

      <p className="font-cormorant italic font-light text-[0.85rem] tracking-[0.55em] uppercase text-[rgba(212,160,23,0.35)]">
        Hotel Firdous
      </p>

      <div className="font-cormorant font-light text-[clamp(6rem,18vw,20rem)] leading-none tracking-[-0.04em]
                      bg-[linear-gradient(160deg,#E8B923_0%,#D4A017_40%,#8B2635_100%)]
                      bg-clip-text [-webkit-background-clip:text] text-transparent [-webkit-text-fill-color:transparent]
                      drop-shadow-[0_0_40px_rgba(212,160,23,0.15)]">
        {count.toLocaleString()}
      </div>

      <p className="font-sans-hotel font-extralight text-[0.44rem] tracking-[0.5em] uppercase text-[rgba(212,160,23,0.28)]">
        Metres Above Sea Level
      </p>

      <div className="w-20 h-px bg-[rgba(212,160,23,0.15)] mt-2 overflow-hidden">
        <div
          className="h-full bg-[linear-gradient(to_right,var(--fh-maroon,#6B1A1A),var(--fh-gold,#D4A017))] transition-[width] duration-[1600ms] ease-in-out"
          style={{ width: `${barW}%` }}
        />
      </div>
    </div>
  );
}
