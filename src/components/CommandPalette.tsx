import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CornerDownLeft, Search } from 'lucide-react';
import { usePublished } from '../lib/store';
import { matches, stripTags } from '../lib/utils';
import { useT } from '../lib/i18n';

type Result = { key: string; kind: string; title: string; sub: string; run: () => void; title_: string; body: string };

/** Site search: matches only the titles and text of published content. */
export default function CommandPalette({ close, go, playVideo }: { close: () => void; go: (to: string) => void; playVideo: (v: any) => void }) {
  const pub = usePublished();
  const t = useT();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const all = useMemo<Result[]>(() => [
    ...pub.posts.map(p => ({ key: 'p' + p.id, kind: 'Article', title: p.title, sub: p.excerpt, title_: p.title, body: [p.excerpt, stripTags(p.content)].join(' '), run: () => go(`/blog/${p.slug}`) })),
    ...pub.daily.map(d => ({ key: 'd' + d.id, kind: 'Daily', title: d.title, sub: d.text, title_: d.title, body: d.text, run: () => go(`/daily#${d.id}`) })),
    ...pub.papers.map(p => ({ key: 'pa' + p.id, kind: 'Paper', title: p.title, sub: p.tldr, title_: p.title, body: [p.tldr, p.takeaway ?? ''].join(' '), run: () => go(`/papers#${p.id}`) })),
    ...pub.recommendations.map(r => ({ key: 'r' + r.id, kind: 'Pick', title: r.title, sub: r.why, title_: r.title, body: r.why, run: () => go(`/picks#${r.id}`) })),
    ...pub.projects.map(p => ({ key: 'pr' + p.id, kind: 'Project', title: p.title, sub: p.description, title_: p.title, body: p.description, run: () => go(`/projects#${p.id}`) })),
    ...pub.videos.map(v => ({ key: 'v' + v.id, kind: 'Video', title: v.title, sub: v.description, title_: v.title, body: v.description, run: () => playVideo(v) })),
    ...pub.notes.map(n => ({ key: 'n' + n.id, kind: 'Note', title: n.title, sub: n.text, title_: n.title, body: n.text, run: () => go(`/notes#${n.id}`) })),
  ], [pub, go, playVideo]);

  // Title matches first, then matches in the text.
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const inTitle = all.filter(r => matches(q, r.title_));
    const inBody = all.filter(r => !inTitle.includes(r) && matches(q, r.title_, r.body));
    return [...inTitle, ...inBody].slice(0, 40);
  }, [all, q]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const choose = (r?: Result) => { if (!r) return; close(); r.run(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
    if (e.key === 'Escape') close();
  };

  return (
    <motion.div className="backdrop palette-backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="palette" role="dialog" aria-label={t('Search')} onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, y: -16, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
        <div className="palette-input">
          <Search size={17} />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey} placeholder={t('Search by title or text…')}
            aria-label={t('Search')} aria-controls="palette-results" aria-activedescendant={results[active] ? `pr-${active}` : undefined} />
          <kbd>esc</kbd>
        </div>
        <div className="palette-results" id="palette-results" role="listbox" ref={list}>
          {results.map((r, i) => (
            <button key={r.key} id={`pr-${i}`} data-i={i} role="option" aria-selected={i === active} className={i === active ? 'on' : ''}
              onMouseMove={() => setActive(i)} onClick={() => choose(r)}>
              <span className="pr-main"><b>{r.title}</b>{r.sub && <small>{r.sub}</small>}</span>
              <span className="pr-kind">{t(r.kind)}</span>
              {i === active && <CornerDownLeft size={13} />}
            </button>
          ))}
          {!q.trim() && <div className="palette-empty">{t('Type to search the titles and text of everything published.')}</div>}
          {q.trim() && results.length === 0 && <div className="palette-empty">{t('No titles or text match “{q}”.', { q })}</div>}
        </div>
      </motion.div>
    </motion.div>
  );
}
