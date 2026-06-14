'use client';
import { useEffect, useRef, useState } from 'react';
import heroImg from '../../images/rest 6.JPG';
import mountainsImg from '../../images/mountains.png';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api';

const easeOut  = (t) => 1 - Math.pow(1 - t, 3);
const easeSlow = (t) => t * t * (3 - 2 * t);

export default function Hero({ ready }) {
  const canvasRef = useRef(null);
  const imgRef    = useRef(null);
  const textRef   = useRef(null);
  const builtRef  = useRef(false);
  const reposRef  = useRef(null);

  const [cueVis,     setCueVis]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile,   setIsMobile]   = useState(false);
  const [heroImgSrc, setHeroImgSrc] = useState(heroImg.src);
  const [heroMediaType, setHeroMediaType] = useState('image');

  const router = useRouter();

  useEffect(() => {
    fetch(`${API_BASE}/media/?category=hero`)
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data.results || []);
        if (list.length > 0) {
          const first = list[0];
          setHeroMediaType(first.media_type || 'image');
          if (first.media_type === 'video' && first.video_url) setHeroImgSrc(first.video_url);
          else if (first.image_url) setHeroImgSrc(first.image_url);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 428);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Canvas particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let CW = 0, CH = 0, raf;
    const resize = () => { CW = canvas.width = window.innerWidth; CH = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const mkP = () => ({
      x: Math.random() * CW, y: Math.random() * CH * 1.1,
      r: Math.random() * 1.2 + 0.15, vy: -(Math.random() * 0.28 + 0.04),
      vx: (Math.random() - 0.5) * 0.035, op: Math.random() * 0.5 + 0.08,
      tw: Math.random() * Math.PI * 2, t: Math.random(),
    });
    const pts = Array.from({ length: 120 }, mkP);
    const draw = () => {
      ctx.clearRect(0, 0, CW, CH);
      pts.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.tw += 0.015;
        if (p.y < -4) { Object.assign(p, mkP()); p.y = CH + 4; }
        const a = p.op * (0.55 + 0.45 * Math.sin(p.tw));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.t > 0.6 ? `rgba(232,185,35,${a})` : p.t > 0.3 ? `rgba(212,160,23,${a * 0.7})` : `rgba(139,38,53,${a * 0.4})`;
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 100) {
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(212,160,23,${(1 - d / 100) * 0.032})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  // Scroll animation — modifies DOM nodes directly (not JSX props)
  useEffect(() => {
    const textEl = textRef.current;
    const imgEl  = imgRef.current;
    if (!textEl || !imgEl) return;

    const fn = () => {
      const p = Math.min(5, Math.max(0, window.scrollY / window.innerHeight));
      const W = window.innerWidth;
      const H = window.innerHeight;

      const ep = easeOut(Math.min(1, p * 1.1));
      const tw = textEl.offsetWidth  || 260;
      const th = textEl.offsetHeight || 100;
      const cx = (W - tw) / 2;
      const cy = H * 0.42 - th / 2;
      const endX = W < 768 ? 68 : 88;
      const tx = cx + (endX - cx) * ep;
      const ty = cy + (14   - cy) * ep;
      const ts = 1 + (0.36 - 1) * ep;

      textEl.style.left            = '0';
      textEl.style.top             = '0';
      textEl.style.transformOrigin = '0 0';
      textEl.style.transform       = `translate(${tx}px, ${ty}px) scale(${ts})`;
      textEl.style.visibility      = 'visible';

      const fade = `${Math.max(0, 1 - ep * 1.8)}`;
      const eye  = document.getElementById('fh-eye-span');
      const sub  = document.getElementById('fh-sub-span');
      const rule = document.getElementById('fh-hrule');
      if (eye)  eye.style.opacity  = fade;
      if (sub)  sub.style.opacity  = fade;
      if (rule) rule.style.opacity = fade;

      const pAnim = Math.min(1, p / 0.65);
      const tW = Math.min(620, Math.max(500, W * 0.90));
      const tH = Math.min(580, Math.max(320, H * 0.25));
      const tL = W - tW - W * 0.07;
      const tT = (H - tH) / 2;

      const xP = easeOut(pAnim);
      const yP = easeSlow(Math.pow(pAnim, 1.5));
      const panelSlide = p <= 1 ? 0 : -(p - 1) * H;

      imgEl.style.left         = `${xP * tL}px`;
      imgEl.style.top          = `${yP * tT + panelSlide}px`;
      imgEl.style.width        = `${W + xP * (tW - W)}px`;
      imgEl.style.height       = `${H + yP * (tH - H)}px`;
      imgEl.style.borderRadius = `${xP * 10}px`;
      imgEl.style.visibility   = 'visible';
      imgEl.style.opacity      = p > 3.8 ? '0' : '1';
      imgEl.style.zIndex       = pAnim < 1 ? '2' : '3';

      const ga = Math.max(0, pAnim - 0.3) / 0.7;
      imgEl.style.boxShadow = ga > 0
        ? `0 16px 64px rgba(0,0,0,.55), 0 0 ${(ga * 48).toFixed(0)}px rgba(212,160,23,${(ga * 0.18).toFixed(2)})`
        : 'none';
    };

    reposRef.current = fn;
    requestAnimationFrame(fn);
    window.addEventListener('scroll', fn, { passive: true });
    window.addEventListener('resize', fn);
    return () => { window.removeEventListener('scroll', fn); window.removeEventListener('resize', fn); };
  }, []);

  // Hero entrance
  useEffect(() => {
    if (!ready || builtRef.current) return;
    builtRef.current = true;
    const build = (id, text, base) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = '';
      [...text].forEach((ch, i) => {
        const s = document.createElement('span');
        s.style.cssText = `display:inline-block;transform:translateY(110%);opacity:0;animation:fh-hL 1s cubic-bezier(0.16,1,.3,1) ${base + i * 80}ms forwards`;
        s.textContent = ch;
        el.appendChild(s);
      });
    };
    build('fh-hw1', 'HOTEL',   0);
    build('fh-hw2', 'FIRDOUS', 160);
    const eye = document.getElementById('fh-eye-span');
    if (eye) eye.style.cssText = 'opacity:1;transition:transform .9s cubic-bezier(0.16,1,.3,1);transform:translateY(0)';
    setTimeout(() => {
      const r = document.getElementById('fh-hrule');
      if (r) { r.style.transition = 'width 1.2s ease'; r.style.width = '50px'; }
    }, 750);
    setTimeout(() => {
      const s = document.getElementById('fh-sub-span');
      if (s) s.style.cssText = 'opacity:1;transition:transform 1s cubic-bezier(0.16,1,.3,1);transform:translateY(0)';
    }, 950);
    setTimeout(() => { if (reposRef.current) reposRef.current(); }, 220);
    setTimeout(() => setCueVis(true), 2800);
  }, [ready]);

  return (
    <>
      {/* Fixed brand text — initial state; scroll handler overrides style imperatively */}
      <div ref={textRef}
        className="fixed left-0 top-0 z-[49] pointer-events-none invisible will-change-transform text-center">
        <div className="overflow-hidden mb-2">
          <span id="fh-eye-span"
            className="block translate-y-full font-sans-hotel text-md tracking-[0.55em] uppercase text-[var(--fh-gold,#D4A017)]">
            Leh · Ladakh · 3,524m
          </span>
        </div>
        <h1 className="font-sans-hotel font-light text-[clamp(2.2rem,4.8vw,6rem)] leading-[0.9] tracking-[-0.01em] text-[var(--fh-pale,#F5E6D3)] m-0 whitespace-nowrap">
          <span className="inline overflow-hidden"><span id="fh-hw1" /></span>
          {' '}
          <span className="inline overflow-hidden"><span id="fh-hw2" /></span>
        </h1>
        <div id="fh-hrule"
          className="w-0 h-px my-3 mx-auto bg-[linear-gradient(to_right,var(--fh-gold,#D4A017),var(--fh-maroon-l,#8B2635),rgba(212,160,23,0.15))]"
        />
        <div className="overflow-hidden">
          <span id="fh-sub-span"
            className="block translate-y-full font-sans-hotel text-sm font-semibold tracking-[0.44em] uppercase text-[var(--fh-gold,#D4A017)]">
            Every Adventure Begins Here
          </span>
        </div>
      </div>

      {/* Fixed hotel image — dimensions/position overridden imperatively by scroll handler */}
      <div ref={imgRef}
        className="fixed left-0 top-0 w-full h-full z-[2] overflow-hidden invisible will-change-[left,top,width,height,border-radius]">
        {heroMediaType === 'video' ? (
          <video
            src={heroImgSrc}
            autoPlay muted loop playsInline
            className="w-full h-full object-cover object-center block"
          />
        ) : (
          <img
            src={heroImgSrc}
            alt="Hotel Firdous, Leh, Ladakh"
            draggable={false}
            className="w-full h-full object-cover object-center block"
          />
        )}
      </div>

      {/* Mobile hamburger */}
      {isMobile && (
        <>
          <button onClick={() => setMobileOpen(true)}
            className="fixed top-[18px] left-[18px] z-[1500] flex flex-col gap-[5px] px-[10px] py-2
                       bg-[rgba(10,5,6,0.75)] backdrop-blur-[10px]
                       border border-[rgba(212,160,23,0.25)] cursor-pointer">
            {[0, 1, 2].map(i => (
              <span key={i} className="block w-5 h-[1.5px] bg-[var(--fh-gold,#D4A017)]" />
            ))}
          </button>

          {mobileOpen && (
            <div className="fixed inset-0 z-[1600] flex flex-col items-center justify-center gap-7
                            bg-[radial-gradient(ellipse_80%_60%_at_50%_30%,rgba(107,26,26,0.22)_0%,transparent_60%),var(--fh-bg,#0A0506)]">
              <button onClick={() => setMobileOpen(false)}
                className="absolute top-5 right-6 bg-transparent border-none text-[rgba(212,160,23,0.55)] text-[1.4rem] cursor-pointer">
                ✕
              </button>
              <div className="font-sans-hotel italic font-light text-[1.3rem] tracking-[0.14em] text-[var(--fh-gold,#D4A017)]">
                Hotel Firdous
              </div>
              <div className="w-10 h-px bg-[rgba(212,160,23,0.3)]" />
              {[
                { label: 'Suites',      fn: () => setMobileOpen(false) },
                { label: 'Experiences', fn: () => setMobileOpen(false) },
                { label: 'Gallery',     fn: () => setMobileOpen(false) },
                { label: 'Contact',     fn: () => setMobileOpen(false) },
                { label: 'Book Now',    fn: () => { setMobileOpen(false); router.push('/rooms'); } },
              ].map(({ label, fn }) => (
                <button key={label} onClick={fn}
                  className="bg-transparent border-none cursor-pointer font-cormorant font-light
                             text-[clamp(1.7rem,7vw,2.2rem)] tracking-[0.06em]
                             text-[var(--fh-pale,#F5E6D3)] transition-colors duration-300
                             hover:text-[var(--fh-gold,#D4A017)]">
                  {label}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Hero section */}
      <section className="relative h-screen overflow-hidden bg-[var(--fh-bg,#0A0506)]">

        {/* Canvas — floats above fixed image */}
        <canvas ref={canvasRef} className="absolute inset-0 z-[5] pointer-events-none" />

        {/* Cinematic overlay */}
        {/* <div className="absolute inset-0 z-[3] pointer-events-none
                        bg-[radial-gradient(ellipse_55%_45%_at_50%_46%,rgba(10,5,6,0.04)_0%,rgba(10,5,6,0.5)_70%),linear-gradient(180deg,rgba(10,5,6,0.7)_0%,rgba(10,5,6,0.06)_32%,rgba(10,5,6,0.22)_65%,rgba(10,5,6,0.96)_100%)]" /> */}

        {/* Warm horizon glow */}
        {/* <div className="absolute inset-0 z-[4] pointer-events-none
                        bg-[radial-gradient(ellipse_100%_28%_at_50%_90%,rgba(107,26,26,0.65)_0%,transparent_55%),radial-gradient(ellipse_50%_14%_at_50%_84%,rgba(212,160,23,0.18)_0%,transparent_42%)]" /> */}

        {/* Grain */}
        <div className="absolute inset-0 z-[6] opacity-[0.03] pointer-events-none bg-[length:200px]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

        {/* Mountain banner */}
        {/* <div className="absolute bottom-0 inset-x-0 z-[7] pointer-events-none h-[58vh] translate-y-full animate-[fh-mUp_2.4s_cubic-bezier(0.16,1,.3,1)_1.1s_forwards]"> */}
          {/* fade to hero background at the top edge */}
          {/* <div className="absolute inset-0 z-[1]"
            style={{ background: 'linear-gradient(to bottom, rgba(10,5,6,1) 0%, rgba(10,5,6,0.4) 30%, transparent 55%)' }} /> */}
          <div
            className="absolute -bottom-10 inset-x-0 z-[7] pointer-events-none translate-y-full animate-[fh-mUp_2.4s_cubic-bezier(0.16,1,.3,1)_1.1s_forwards]"
            style={{
              backgroundImage: `url(${mountainsImg.src})`,
              backgroundRepeat: 'repeat-x',
              // backgroundPosition: 'relative 50% 100%',
              backgroundSize: 'contain',
              height: '30%',
              // bottom:
            }}
          />
        {/* </div> */}

        {/* Scroll cue */}
        <div className={`absolute bottom-12 right-[52px] z-[8] flex flex-col items-center gap-2 transition-opacity duration-[1000ms] ease-in-out ${cueVis ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative w-px h-[52px] bg-[rgba(212,160,23,0.2)] overflow-hidden">
            <div className={`absolute top-[-100%] left-0 w-full h-full bg-[linear-gradient(to_bottom,var(--fh-gold-b,#E8B923),var(--fh-maroon-l,#8B2635))] ${cueVis ? 'animate-[fh-scFall_2.2s_ease-in-out_infinite]' : ''}`} />
          </div>
          <span className="font-sans-hotel text-[0.4rem] font-light tracking-[0.44em] uppercase text-[rgba(212,160,23,0.38)] [writing-mode:vertical-rl] rotate-180">
            Scroll
          </span>
        </div>
      </section>
    </>
  );
}
