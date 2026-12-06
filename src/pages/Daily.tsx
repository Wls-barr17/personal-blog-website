import { useMemo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Lightbulb, Link2, MessageCircle, Newspaper, Rocket } from 'lucide-react';
import { usePublished } from '../lib/store';
import type { DailyKind } from '../lib/types';
import { dayKey, formatDate, safeHost, toDay } from '../lib/utils';
import { useHashFocus } from '../lib/useHashFocus';
import { useT } from '../lib/i18n';
import { Empty, Reveal } from '../components/ui';

export const DAILY_META: Record<DailyKind, { label: string; color: string; icon: ReactNode }> = {
  news: { label: 'News', color: '#2f6db5', icon: <Newspaper size={11} /> },
  til: { label: 'TIL', color: '#1f8a5b', icon: <Lightbulb size={11} /> },
  link: { label: 'Link', color: '#b7791f', icon: <Link2 size={11} /> },
  thought: { label: 'Thought', color: '#7a4fc4', icon: <MessageCircle size={11} /> },
  release: { label: 'Shipped', color: '#0e7490', icon: <Rocket size={11} /> },
};

export default function Daily() {
  const { daily } = usePublished();
  const t = useT();
  useHashFocus([daily.length]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof daily>();
    for (const d of daily) { const day = toDay(d.date); const key = day ? dayKey(day) : 'undated'; map.set(key, [...(map.get(key) || []), d]); }
    return [...map.values()].map(items => ({ date: items[0].date, items }));
  }, [daily]);

  return (
    <main className="wrap page daily-layout">
      <aside className="daily-aside">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .6 }}>
          <span className="kicker">{t('Every day')}</span>
          <h1>{t('The Daily Briefing')}</h1>
          <p>{t('Short dispatches: news worth knowing, things learned, links worth keeping and what got shipped.')}</p>
        </motion.div>
      </aside>

      <div className="briefing-days">
        {groups.map((g, gi) => (
          <section key={gi} className="brief-day">
            <h2 className="dateline">{formatDate(g.date, 'long')}</h2>
            <div className="brief-entries">
              {g.items.map((d, i) => {
                const M = DAILY_META[d.kind] ?? DAILY_META.thought;
                return (
                  <Reveal key={d.id} as="article" delay={i * .04} className="brief-entry">
                    <div id={d.id}>
                      {d.image && <figure className="brief-photo"><img src={d.image} alt="" loading="lazy" /></figure>}
                      <span className="kicker" style={{ color: M.color }}>{t(M.label)}</span>
                      <h3 className="headline">{d.title}</h3>
                      {d.text && <p>{d.text}</p>}
                      <div className="entry-meta">
                        {d.tags.map(tag => <span key={tag} className="tag">#{tag}</span>)}
                        {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="source">{d.source || safeHost(d.url)} <ExternalLink size={11} /></a>}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        ))}
        {daily.length === 0 && <Empty title="No briefings yet.">{t('The first entry will appear here.')}</Empty>}
      </div>
    </main>
  );
}
