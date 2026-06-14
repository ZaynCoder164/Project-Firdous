'use client';
import { useEffect, useRef, useState } from 'react';

const ROOMS = [
  { n: '01', name: 'Valley\nView Suite',    meta: '82 m²  ·  Mountain Terrace',       img: 'https://picsum.photos/id/1015/700/900' },
  { n: '02', name: 'Sky\nRetreat Suite',    meta: '95 m²  ·  Private Deck',            img: 'https://picsum.photos/id/1036/700/900' },
  { n: '03', name: 'Zenith\nPenthouse',     meta: '140 m²  ·  Stargazing Terrace',     img: 'https://picsum.photos/id/1020/700/900' },
];

function RoomCard({ room }) {
  const cardRef  = useRef(null);
  const glareRef = useRef(null);
  const tRef     = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  const [hov, setHov] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    let raf;
    const loop = () => {
      const t = tRef.current;
      t.cx += (t.x - t.cx) * 0.1;
      t.cy += (t.y - t.cy) * 0.1;
      // 3D perspective tilt — computed from mouse position, must stay inline
      card.style.transform = `perspective(1100px) rotateY(${t.cx}deg) rotateX(${-t.cy}deg)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e) => {
    const r = cardRef.current.getBoundingClientRect();
    tRef.current.x = ((e.clientX - r.left) / r.width  - 0.5) * 18;
    tRef.current.y = ((e.clientY - r.top)  / r.height - 0.5) * 18;
    if (glareRef.current) {
      const gx = ((e.clientX - r.left) / r.width  * 100).toFixed(1);
      const gy = ((e.clientY - r.top)  / r.height * 100).toFixed(1);
      glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(212,160,23,.25), rgba(107,26,26,.1) 40%, transparent 58%)`;
      glareRef.current.style.opacity = '1';
    }
  };
  const onLeave = () => {
    tRef.current.x = 0; tRef.current.y = 0;
    if (glareRef.current) glareRef.current.style.opacity = '0';
    setHov(false);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={onLeave}
      className={`flex-shrink-0 relative overflow-hidden [transform-style:preserve-3d]
                  border transition-[border-color] duration-500
                  ${hov ? 'border-[rgba(212,160,23,0.28)]' : 'border-[rgba(212,160,23,0.08)]'}`}
      style={{ width: 'clamp(230px,24vw,340px)', height: 'clamp(330px,64vh,540px)' }}
    >
      {/* Ghost room number */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0
                      font-cormorant font-light text-[9rem] leading-none text-transparent
                      pointer-events-none select-none"
        style={{ WebkitTextStroke: '1px rgba(212,160,23,.08)' }}
      >
        {room.n}
      </div>

      <img src={room.img} alt={room.name.replace('\n', ' ')}
        className={`absolute inset-0 w-full h-[115%] object-cover
                    transition-[transform] duration-[900ms] ease-in-out
                    [filter:sepia(0.25)_saturate(1.2)_brightness(0.8)_hue-rotate(-5deg)]
                    ${hov ? 'scale-[1.09] -translate-y-[3%]' : 'scale-100'}`}
      />

      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,5,6,0.98)_0%,rgba(74,14,20,0.4)_45%,transparent_75%)]" />

      {/* Glare overlay — background set imperatively by onMove handler */}
      <div ref={glareRef} className="absolute inset-0 opacity-0 pointer-events-none transition-opacity duration-[400ms]" />

      <div
        className={`absolute bottom-0 left-0 right-0 px-[22px] py-[26px]
                    transition-transform duration-500 ease-[cubic-bezier(0.16,1,.3,1)]
                    ${hov ? 'translate-y-0' : 'translate-y-[5px]'}`}
      >
        <div className="font-sans-hotel text-[0.42rem] font-light tracking-[0.44em] uppercase text-[var(--fh-gold-b,#E8B923)] mb-[7px]">
          Suite · {room.n}
        </div>
        <div className="font-cormorant font-light text-[clamp(1.5rem,2.1vw,2.3rem)] text-[var(--fh-pale,#F5E6D3)] leading-[1.15] whitespace-pre-line">
          {room.name}
        </div>
        <div className="font-sans-hotel text-[0.42rem] font-light tracking-[0.28em] uppercase text-[rgba(245,230,211,0.35)] mt-[5px]">
          {room.meta}
        </div>

        <div
          className={`inline-flex items-center gap-[9px] mt-[14px] font-sans-hotel text-[0.44rem] font-light
                      tracking-[0.28em] uppercase text-[var(--fh-gold-b,#E8B923)]
                      transition-[opacity,transform] duration-[400ms] ease-in-out delay-[60ms]
                      ${hov ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[5px]'}`}
        >
          Explore
          <span
            className="inline-block h-px bg-[linear-gradient(to_right,var(--fh-gold,#D4A017),var(--fh-maroon-l,#8B2635))] transition-[width] duration-[400ms]"
            style={{ width: hov ? 28 : 16 }}
          />
        </div>
      </div>
    </div>
  );
}

export default function RoomsHorizontal() {
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const onScroll = () => {
      const r    = outer.getBoundingClientRect();
      const p    = Math.min(1, Math.max(0, -r.top / (outer.offsetHeight - window.innerHeight)));
      const maxX = track.scrollWidth - window.innerWidth;
      // Scroll-driven horizontal translation — must stay inline
      track.style.transform = `translateX(${-p * maxX * 0.88}px)`;
      setPage(Math.min(3, Math.floor(p * 3) + 1));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div ref={outerRef} className="relative h-screen">
      <div className="sticky top-0 h-screen overflow-hidden
                      bg-[#b18b2c]">

        {/* Edge vignette */}
        <div className="absolute inset-0 pointer-events-none z-[3] bg-[radial-gradient(ellipse_100%_100%_at_50%_50%,transparent_45%,rgba(10,5,6,0.65)_100%)]" />

        {/* Header */}
        <div className="absolute top-11 left-[52px] right-[52px] z-[4] flex items-baseline justify-between">
          <span className="font-cormorant font-semibold italic text-[clamp(1.4rem,2.5vw,2.8rem)] text-[rgba(245,230,211,0.45)]">
            Private Suites
          </span>
          <span className="font-sans-hotel text-[0.44rem] font-light tracking-[0.36em] text-[var(--fh-gold,#D4A017)]">
            {String(page).padStart(2, '0')} / 03
          </span>
        </div>

        {/* Scrolling track — transform applied imperatively */}
        <div ref={trackRef}
          className="absolute top-0 left-0 flex items-center h-full px-[12vw] gap-[3.5vw] will-change-transform"
        >
          {ROOMS.map((room, i) => <RoomCard key={i} room={room} />)}
        </div>
      </div>
    </div>
  );
}
