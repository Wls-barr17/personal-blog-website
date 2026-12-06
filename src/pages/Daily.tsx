import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Flame, Lightbulb, Link2, MessageCircle, Newspaper, Rocket, Zap } from 'lucide-react';
import { usePublished } from '../lib/store';
import type { DailyKind } from '../lib/types';
import { dayKey, formatDate, matches, safeHost, streak, toDay } from '../lib/utils';
import { Chips, Empty, Heatmap, PageHead } from '../components/ui';
import { useHashFocus } from '../lib/useHashFocus';

export const DAILY_META: Record<DailyKind, { label: string; color: string; icon: ReactNode }> = {
  news: { label: 'News', color: '#60a5fa', icon: <Newspaper size={11} /> },
  til: { label: 'TIL', color: '#34d399', icon: <Lightbulb size={11} /> },
  link: { label: 'Link', color: '#fbbf24', icon: <Link2 size={11} /> },
  thought: { label: 'Thought', color: '#a78bfa', icon: <MessageCircle size={11} /> },
  release: { label: 'Shipped', color: '#f472b6', icon: <Rocket size={11} /> },
};

export default function Daily() {
  const { daily } = usePublished();
  useHashFocus([daily.length]);
  const [kind, setKind] = useState<'All' | string>('All');
  const [q, setQ] = useState('');
  const kinds = ['All', ...Object.values(DAILY_META).map(m => m.label)];
  const counts = Object.fromEntries(kinds.map(k => [k, k === 'All' ? daily.length : daily.filter(d => DAILY_META[d.kind]?.label === k).length]));

  const groups = useMemo(() => {
    const list = daily.filter(d => (kind === 'All' || DAILY_META[d.kind]?.label === kind) && matches(q, d.title, d.text, d.tags));
    const map = new Map<string, typeof list>();
    for (const d of list) { const day = toDay(d.date); const key = day ? dayKey(day) : 'undated'; map.set(key, [...(map.get(key) || []), d]); }
    return [...map.entries()].map(([, items]) => ({ date: items[0].date, items }));
  }, [daily, kind, q]);

  const days = streak(daily.map(d => d.date));

  return (
    <main className="page">
      <PageHead eyebrow="Daily log" title="One line a day." accent="#34d399">
        <p>News I found interesting, things I learned, links worth saving and what I shipped. Short, frequent, honest.</p>
        <div className="head-stats">
          <span><Flame size={14} /> <b>{days}</b> day streak</span>
          <span><Zap size={14} /> <b>{daily.length}</b> entries</span>
        </div>
      </PageHead>

      <div className="card heat-wide"><Heatmap dates={daily.map(d => d.date)} weeks={52} /></div>

      <div className="toolbar">
        <Chips options={kinds} value={kind} onChange={setKind} counts={counts} />
        <input className="search-input" placeholder="Filter the log…" value={q} onChange={e => setQ(e.target.value)} aria-label="Filter daily log" />
      </div>

      <div className="timeline">
        {groups.map((g, gi) => (
          <section key={gi} className="tl-day">
            <div className="tl-date"><span className="tl-dot" /><b>{formatDate(g.date, 'long')}</b><small className="mono">{g.items.length} {g.items.length === 1 ? 'entry' : 'entries'}</small></div>
            <div className="tl-items">
              {g.items.map((d, i) => {
                const M = DAILY_META[d.kind] ?? DAILY_META.thought;
                return (
                  <motion.article key={d.id} id={d.id} className="tl-item card" style={{ '--k': M.color } as React.CSSProperties}
                    initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: i * .05 }}>
                    <span className="kind-badge" style={{ color: M.color, borderColor: M.color }}>{M.icon}{M.label}</span>
                    <h3>{d.title}</h3>
                    <p>{d.text}</p>
                    <div className="tl-meta">
                      {d.tags.map(t => <span key={t} className="tag">#{t}</span>)}
                      {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="link-arrow">{d.source || safeHost(d.url)} <ExternalLink size={12} /></a>}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        ))}
        {groups.length === 0 && <Empty icon={<Zap size={22} />} title="Nothing here yet">Try another filter.</Empty>}
      </div>
    </main>
  );
}
