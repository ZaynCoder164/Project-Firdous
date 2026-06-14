const ITEMS = [
  'Himalayan Wellness', 'High-Altitude Dining', 'Monastery Treks',
  'Stargazing Retreats', 'Cultural Immersion', 'Private Transfers', 'Spa & Restoration',
];

export default function MarqueeStrip() {
  const doubled = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden py-3 bg-[linear-gradient(90deg,var(--fh-maroon-d,#4A0E14),var(--fh-maroon,#6B1A1A),var(--fh-maroon-d,#4A0E14))] border-t border-b border-[rgba(212,160,23,0.2)]">
      <div className="inline-flex whitespace-nowrap animate-[fh-mScroll_30s_linear_infinite]">
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-[18px] px-[18px] font-sans-hotel text-[9px] font-medium tracking-[0.4em] uppercase text-[var(--fh-gold-b,#E8B923)]">
            {item}
            <span className="inline-block w-[4px] h-[4px] rounded-full bg-[var(--fh-gold,#D4A017)] shadow-[0_0_6px_rgba(232,185,35,0.5)] flex-shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
