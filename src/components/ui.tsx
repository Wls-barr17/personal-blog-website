import { useRef, type CSSProperties, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { hash, toDay, dayKey } from '../lib/utils';

/** Fades and lifts children into view once they enter the viewport. */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y: 26, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: .7, delay, ease: [.2, .7, .2, 1] }}>
      {children}
    </M>
  );
}

/** Card that tilts in 3D toward the pointer and shows a spotlight where the pointer is. */
export function Tilt({ children, className = '', max = 7, style, onClick }: { children: ReactNode; className?: string; max?: number; style?: CSSProperties; onClick?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: RPointerEvent) => {
    const el = ref.current; if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(.5 - y) * max}deg`); el.style.setProperty('--ry', `${(x - .5) * max}deg`);
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
  };
  const leave = () => { const el = ref.current; if (!el) return; el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  return (
    <div ref={ref} className={`tilt ${className}`} style={style} onPointerMove={move} onPointerLeave={leave} onClick={onClick}
      role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={onClick ? e => { if (e.key === 'Enter') onClick(); } : undefined}>
      <span className="spot" aria-hidden="true" />
      {children}
    </div>
  );
}

/** Deterministic generative artwork for items without a cover image. */
export function Cover({ seed, label, className = '' }: { seed: string; label?: string; className?: string }) {
  const h = hash(seed); const hueA = h % 360, hueB = (hueA + 50 + (h >>> 8) % 90) % 360; const variant = (h >>> 4) % 3;
  const rings = Array.from({ length: 7 }, (_, i) => i);
  return (
    <div className={`cover ${className}`} style={{ '--ha': hueA, '--hb': hueB } as CSSProperties}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`g${h}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${hueA} 80% 55%)`} /><stop offset="1" stopColor={`hsl(${hueB} 75% 45%)`} />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill={`hsl(${hueA} 40% 9%)`} />
        {variant === 0 && rings.map(i => <circle key={i} cx={300 - (h % 80)} cy={120} r={20 + i * 24} fill="none" stroke={`url(#g${h})`} strokeOpacity={1 - i / 8} strokeWidth="1.2" />)}
        {variant === 1 && rings.map(i => <path key={i} d={`M0 ${60 + i * 22} C 120 ${(h >>> i) % 120}, 260 ${240 - ((h >>> (i + 3)) % 140)}, 400 ${40 + i * 24}`} fill="none" stroke={`url(#g${h})`} strokeOpacity={.25 + i / 10} strokeWidth="1.4" />)}
        {variant === 2 && Array.from({ length: 48 }, (_, i) => <rect key={i} x={(i % 12) * 34 + 6} y={Math.floor(i / 12) * 58 + 8} width="26" height="50" rx="4" fill={`url(#g${h})`} opacity={((h >>> (i % 24)) & 3) / 4 + .08} />)}
        <circle cx={80 + (h % 120)} cy={60 + (h % 90)} r="70" fill={`hsl(${hueB} 90% 60%)`} opacity=".22" style={{ filter: 'blur(30px)' }} />
      </svg>
      {label && <span className="cover-label">{label}</span>}
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  if (!value) return null;
  return <span className="stars" aria-label={`${value} of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} className={i < value ? 'on' : ''} fill={i < value ? 'currentColor' : 'none'} />)}</span>;
}

export function PageHead({ eyebrow, title, children, accent }: { eyebrow: string; title: string; children?: ReactNode; accent?: string }) {
  return (
    <header className="page-head">
      <motion.span className="eyebrow" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .5 }}>
        <i className="pulse" style={accent ? { background: accent } : undefined} />{eyebrow}
      </motion.span>
      <h1 className="display">
        {title.split(' ').map((w, i) => (
          <motion.span key={i} className="word" initial={{ opacity: 0, y: '0.6em', rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: .7, delay: .08 * i + .1, ease: [.2, .7, .2, 1] }}>{w}&nbsp;</motion.span>
        ))}
      </h1>
      {children && <motion.div className="page-lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .35, duration: .6 }}>{children}</motion.div>}
    </header>
  );
}

export function Chips<T extends string>({ options, value, onChange, counts }: { options: T[]; value: T; onChange: (v: T) => void; counts?: Record<string, number> }) {
  return (
    <div className="chips" role="tablist">
      {options.map(o => (
        <button key={o} role="tab" aria-selected={o === value} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {o === value && <motion.span layoutId={`chip-${options.join('')}`} className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span>{o}{counts?.[o] !== undefined && <small>{counts[o]}</small>}</span>
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return <div className="empty">{icon}<b>{title}</b>{children && <span>{children}</span>}</div>;
}

/** GitHub-style yearly heatmap of everything published. */
export function Heatmap({ dates, weeks = 26 }: { dates: any[]; weeks?: number }) {
  const counts = new Map<string, number>();
  dates.forEach(d => { const day = toDay(d); if (day) counts.set(dayKey(day), (counts.get(dayKey(day)) || 0) + 1); });
  const end = new Date(); end.setHours(0, 0, 0, 0);
  const start = new Date(end); start.setDate(end.getDate() - (weeks * 7 - 1) - end.getDay());
  const days: { date: Date; count: number }[] = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) days.push({ date: new Date(d), count: counts.get(dayKey(d)) || 0 });
  const total = days.reduce((s, d) => s + d.count, 0);
  const months: { label: string; col: number }[] = [];
  days.forEach((d, i) => { if (d.date.getDate() === 1 || i === 0) months.push({ label: d.date.toLocaleString('en-US', { month: 'short' }), col: Math.floor(i / 7) }); });
  return (
    <div className="heatmap">
      <div className="heat-months" style={{ gridTemplateColumns: `repeat(${Math.ceil(days.length / 7)}, 1fr)` }}>
        {months.map(m => <span key={m.label + m.col} style={{ gridColumn: m.col + 1 }}>{m.label}</span>)}
      </div>
      <div className="heat-grid" style={{ gridTemplateColumns: `repeat(${Math.ceil(days.length / 7)}, 1fr)` }}>
        {days.map((d, i) => (
          <motion.span key={i} className={`heat l${Math.min(d.count, 4)}`} title={`${d.count} on ${d.date.toDateString()}`}
            initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }}
            transition={{ delay: Math.floor(i / 7) * .018, duration: .3 }} />
        ))}
      </div>
      <div className="heat-legend"><span>{total} entries · last {weeks} weeks</span><span>Less</span>{[0, 1, 2, 3, 4].map(n => <i key={n} className={`heat l${n}`} />)}<span>More</span></div>
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row.map((w, i) => <span key={i}><i>✦</i>{w}</span>)}</div></div>;
}

export function VideoModal({ video, close }: { video: { youtubeId: string; title: string; description?: string }; close: () => void }) {
  return (
    <motion.div className="backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="video-dialog" onClick={e => e.stopPropagation()} initial={{ scale: .92, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .95, opacity: 0 }}>
        <button className="icon-btn dialog-x" onClick={close} aria-label="Close video"><X size={18} /></button>
        <div className="ratio"><iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
        <div className="video-copy"><h3>{video.title}</h3>{video.description && <p>{video.description}</p>}</div>
      </motion.div>
    </motion.div>
  );
}
