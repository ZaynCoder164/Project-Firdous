'use client';
import { useEffect, useRef, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

function Stars({ rating }) {
  return (
    <div className="flex gap-[3px] justify-center">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} className={`text-[0.65rem] ${s <= rating ? 'text-[var(--fh-gold,#D4A017)]' : 'text-[rgba(212,160,23,0.18)]'}`}>
          ★
        </span>
      ))}
    </div>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [visible, setVisible] = useState(false);
  const [active,  setActive]  = useState(0);
  const outerRef  = useRef(null);
  const timerRef  = useRef(null);

  useEffect(() => {
    fetch(`${API_BASE}/reviews/`)
      .then(r => r.json())
      .then(data => setReviews(Array.isArray(data) ? data : (data.results || [])))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (outerRef.current) io.observe(outerRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reviews.length < 2) return;
    timerRef.current = setInterval(() => {
      setActive(a => (a + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [reviews]);

  const bump = (i) => {
    clearInterval(timerRef.current);
    setActive(i);
    timerRef.current = setInterval(() => {
      setActive(a => (a + 1) % reviews.length);
    }, 5000);
  };

  const ease  = 'cubic-bezier(0.16,1,.3,1)';
  const empty = reviews.length === 0;
  const rev   = reviews[active] || null;

  return (
    <section ref={outerRef}
      className="relative py-[10vh] px-[8vw] overflow-hidden
                 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgba(74,14,20,0.18)_0%,transparent_65%),var(--fh-bg4,#240E11)]">

      {/* Ghost quote mark */}
      <div className="absolute top-[8%] left-[5vw] font-cormorant text-[28rem] leading-none
                      text-transparent pointer-events-none select-none opacity-[0.035]"
        style={{ WebkitTextStroke: '1px rgba(212,160,23,1)' }}>
        "
      </div>

      {/* Section label */}
      <div
        className="text-center mb-16 transition-[opacity,transform] duration-[900ms]"
        style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)', transitionTimingFunction: ease }}
      >
        <p className="font-sans-hotel text-[0.44rem] tracking-[0.55em] uppercase text-[var(--fh-gold,#D4A017)] mb-3">
          Guest Experiences
        </p>
        <h2 className="font-cormorant font-light text-[clamp(1.8rem,3.5vw,3.2rem)] text-[rgba(245,230,211,0.6)]">
          What Others Say
        </h2>
        <div className="w-10 h-px bg-[var(--fh-gold,#D4A017)] mx-auto mt-4 opacity-40" />
      </div>

      {/* Content — empty state or review card */}
      <div
        className="transition-[opacity,transform] duration-[700ms]"
        style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(24px)', transitionTimingFunction: ease, transitionDelay: '200ms' }}
      >
        {empty ? (
          <div className="max-w-[560px] mx-auto text-center">
            <p className="font-cormorant font-light italic text-[clamp(1.6rem,3vw,2.8rem)] leading-[1.35]
                          text-[rgba(245,230,211,0.55)] mb-6">
              "The silence here speaks louder<br />than any words we could leave behind."
            </p>
            <div className="w-8 h-px bg-[var(--fh-gold,#D4A017)] mx-auto mb-5 opacity-40" />
            <p className="font-sans-hotel text-[0.6rem] tracking-[0.38em] uppercase text-[rgba(212,160,23,0.35)]">
              Be the first to share your Firdous experience
            </p>
          </div>
        ) : (
          <div className="max-w-[780px] mx-auto text-center">
            <Stars rating={rev.rating} />

            {rev.title && (
              <p className="font-cormorant font-light italic text-[clamp(1.2rem,2.2vw,2rem)]
                            text-[var(--fh-pale,#F5E6D3)] mt-5 mb-4 leading-[1.4]">
                "{rev.title}"
              </p>
            )}

            <p className="font-sans-hotel text-[0.78rem] font-light leading-[2] text-[rgba(245,230,211,0.45)] max-w-[600px] mx-auto">
              {rev.comment}
            </p>

            <div className="mt-8 flex flex-col items-center gap-1.5">
              <span className="font-cormorant font-light text-[1.1rem] tracking-[0.04em] text-[var(--fh-pale,#F5E6D3)]">
                {rev.guest_name}
              </span>
              <span className="font-sans-hotel text-[0.44rem] tracking-[0.36em] uppercase text-[rgba(212,160,23,0.35)]">
                Verified Guest
              </span>
            </div>

            {reviews.length > 1 && (
              <div className="flex justify-center gap-2.5 mt-12">
                {reviews.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => bump(i)}
                    className={`rounded-full transition-all duration-300 ${
                      i === active
                        ? 'w-6 h-[5px] bg-[var(--fh-gold,#D4A017)]'
                        : 'w-[5px] h-[5px] bg-[rgba(212,160,23,0.25)] hover:bg-[rgba(212,160,23,0.5)]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
