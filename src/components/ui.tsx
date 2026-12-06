import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { useT } from '../lib/i18n';

/** Fades and lifts children into view once they enter the viewport. */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'article' }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }} transition={{ duration: .6, delay, ease: [.2, .7, .2, 1] }}>
      {children}
    </M>
  );
}

export function Stars({ value }: { value: number }) {
  const t = useT();
  if (!value) return null;
  return <span className="stars" aria-label={t('{v} of 5', { v: value })}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} className={i < value ? 'on' : ''} fill={i < value ? 'currentColor' : 'none'} />)}</span>;
}

/** Newspaper "section front" header: big title, short standfirst, animated rule. */
export function SectionFront({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  const t = useT();
  return (
    <header className="section-front">
      {kicker && <motion.span className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{t(kicker)}</motion.span>}
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.2, .7, .2, 1] }}>{t(title)}</motion.h1>
      {children && <motion.div className="standfirst" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}>{children}</motion.div>}
      <motion.i className="rule-draw" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .9, ease: [.2, .7, .2, 1] }} />
    </header>
  );
}

/** Section page: a narrow sticky column with the section's name, content on the right. */
export function SidePage({ kicker, title, intro, children }: { kicker?: string; title: string; intro?: string; children: ReactNode }) {
  const t = useT();
  return (
    <main className="wrap page side-layout">
      <aside className="side-aside">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .6 }}>
          {kicker && <span className="kicker">{t(kicker)}</span>}
          <h1>{t(title)}</h1>
          {intro && <p>{t(intro)}</p>}
        </motion.div>
      </aside>
      <div className="side-main">{children}</div>
    </main>
  );
}

/** Block heading inside a page, e.g. on the front page. */
export function BlockHead({ title, to, more = 'See all' }: { title: string; to?: string; more?: string }) {
  const t = useT();
  return (
    <div className="block-head">
      <h2>{to ? <Link to={to}>{t(title)}</Link> : t(title)}</h2>
      {to && <Link to={to} className="more">{t(more)} ›</Link>}
    </div>
  );
}

export function Tabs({ options, value, onChange, counts }: { options: string[]; value: string; onChange: (v: string) => void; counts?: Record<string, number> }) {
  const t = useT();
  return (
    <div className="tabs" role="tablist">
      {options.map(o => (
        <button key={o} role="tab" aria-selected={o === value} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {t(o)}{counts?.[o] !== undefined && <small>{counts[o]}</small>}
          {o === value && <motion.span layoutId={`tab-${options.join('')}`} className="tab-line" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
        </button>
      ))}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  const t = useT();
  return <div className="empty"><span className="empty-mark">❧</span><b>{t(title)}</b>{children && <span>{children}</span>}</div>;
}

export function Ticker({ label, items }: { label: string; items: { key: string; text: string; to: string }[] }) {
  const t = useT();
  if (!items.length) return null;
  const row = items.length < 4 ? [...items, ...items, ...items, ...items] : [...items, ...items];
  return (
    <div className="ticker">
      <span className="ticker-label">{t(label)}</span>
      <div className="ticker-viewport">
        <div className="ticker-track" style={{ animationDuration: `${Math.max(30, row.length * 6)}s` }}>
          {row.map((it, i) => <Link key={it.key + i} to={it.to}>{it.text}<i>•</i></Link>)}
        </div>
      </div>
    </div>
  );
}

export function VideoModal({ video, close }: { video: { youtubeId: string; title: string; description?: string }; close: () => void }) {
  const t = useT();
  return (
    <motion.div className="backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="video-dialog" onClick={e => e.stopPropagation()} initial={{ scale: .94, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .96, opacity: 0 }}>
        <button className="icon-btn dialog-x" onClick={close} aria-label={t('Close video')}><X size={18} /></button>
        <div className="ratio"><iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
        <div className="video-copy"><h3>{video.title}</h3>{video.description && <p>{video.description}</p>}</div>
      </motion.div>
    </motion.div>
  );
}
