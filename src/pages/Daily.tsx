import { useMemo, useState, type ReactNode } from 'react';
import { ExternalLink, Lightbulb, Link2, MessageCircle, Newspaper, Rocket } from 'lucide-react';
import { usePublished } from '../lib/store';
import type { DailyKind } from '../lib/types';
import { dayKey, formatDate, matches, safeHost, toDay } from '../lib/utils';
import { useHashFocus } from '../lib/useHashFocus';
import { useT } from '../lib/i18n';
import { Empty, Reveal, SectionFront, Tabs } from '../components/ui';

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
  const [kind, setKind] = useState('All');
  const [q, setQ] = useState('');
  const kinds = ['All', ...Object.values(DAILY_META).map(m => m.label)];

  const groups = useMemo(() => {
    const list = daily.filter(d => (kind === 'All' || DAILY_META[d.kind]?.label === kind) && matches(q, d.title, d.text, d.tags));
    const map = new Map<string, typeof list>();
    for (const d of list) { const day = toDay(d.date); const key = day ? dayKey(day) : 'undated'; map.set(key, [...(map.get(key) || []), d]); }
    return [...map.values()].map(items => ({ date: items[0].date, items }));
  }, [daily, kind, q]);

  return (
    <main className="wrap page">
      <SectionFront kicker="Every day" title="The Daily Briefing">
        <p>{t('Short dispatches: news worth knowing, things learned, links worth keeping and what got shipped.')}</p>
      </SectionFront>

      {daily.length > 0 && (
        <div className="toolbar">
          <Tabs options={kinds} value={kind} onChange={setKind} />
          <input className="search-input" placeholder={t('Search the briefing')} value={q} onChange={e => setQ(e.target.value)} aria-label={t('Search the briefing')} />
        </div>
      )}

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
                        {d.tags.map(t => <span key={t} className="tag">#{t}</span>)}
                        {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="source">{d.source || safeHost(d.url)} <ExternalLink size={11} /></a>}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {daily.length === 0 && <Empty title="No briefings yet.">{t('The first entry will appear here.')}</Empty>}
      {daily.length > 0 && groups.length === 0 && <Empty title="Nothing matches that filter." />}
    </main>
  );
}
