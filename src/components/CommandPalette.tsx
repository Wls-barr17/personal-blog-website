import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Moon, Search } from 'lucide-react';
import { usePublished } from '../lib/store';
import { matches, stripTags } from '../lib/utils';
import { KIND_COLORS } from '../lib/kinds';
import { NAV } from './Layout';

type Result = { key: string; kind: string; title: string; sub: string; run: () => void; text: string };

export default function CommandPalette({ close, go, toggleTheme, playVideo }: { close: () => void; go: (to: string) => void; toggleTheme: () => void; playVideo: (v: any) => void }) {
  const pub = usePublished();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const all = useMemo<Result[]>(() => [
    ...NAV.map(n => ({ key: 'nav' + n.to, kind: 'go to', title: n.label, sub: n.to, text: n.label, run: () => go(n.to) })),
    { key: 'theme', kind: 'action', title: 'Toggle theme', sub: 'light / dark', text: 'theme dark light mode', run: toggleTheme },
    ...pub.daily.map(d => ({ key: 'd' + d.id, kind: 'daily', title: d.title, sub: d.text, text: [d.title, d.text, ...d.tags].join(' '), run: () => go(`/daily#${d.id}`) })),
    ...pub.posts.map(p => ({ key: 'p' + p.id, kind: 'article', title: p.title, sub: `${p.category} · ${p.minutes} min`, text: [p.title, p.excerpt, stripTags(p.content), p.category, ...p.tags].join(' '), run: () => go(`/blog/${p.slug}`) })),
    ...pub.papers.map(p => ({ key: 'pa' + p.id, kind: 'paper', title: p.title, sub: `${p.authors} · ${p.venue} ${p.year}`, text: [p.title, p.authors, p.tldr, p.venue, ...p.tags].join(' '), run: () => go(`/papers#${p.id}`) })),
    ...pub.recommendations.map(r => ({ key: 'r' + r.id, kind: 'pick', title: r.title, sub: `${r.kind} · ${r.creator}`, text: [r.title, r.creator, r.why, r.kind, ...r.tags].join(' '), run: () => go(`/picks#${r.id}`) })),
    ...pub.projects.map(p => ({ key: 'pr' + p.id, kind: 'project', title: p.title, sub: p.technologies.join(' · '), text: [p.title, p.description, ...p.technologies].join(' '), run: () => go(`/projects#${p.id}`) })),
    ...pub.videos.map(v => ({ key: 'v' + v.id, kind: 'video', title: v.title, sub: v.category || 'video', text: [v.title, v.description, ...v.tags].join(' '), run: () => playVideo(v) })),
    ...pub.notes.map(n => ({ key: 'n' + n.id, kind: 'note', title: n.title, sub: n.text, text: [n.title, n.text, ...n.tags].join(' '), run: () => go(`/notes#${n.id}`) })),
  ], [pub, go, toggleTheme, playVideo]);

  const results = useMemo(() => (q ? all.filter(r => matches(q, r.text)) : all.filter(r => r.kind === 'go to' || r.kind === 'action')).slice(0, 40), [all, q]);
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
      <motion.div className="palette" role="dialog" aria-label="Search and commands" onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, y: -20, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: .98 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
        <div className="palette-input">
          <Search size={17} />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search articles, papers, picks, daily log… or type a command"
            aria-label="Search" aria-controls="palette-results" aria-activedescendant={results[active] ? `pr-${active}` : undefined} />
          <kbd>esc</kbd>
        </div>
        <div className="palette-results" id="palette-results" role="listbox" ref={list}>
          {!q && <div className="palette-group">Jump to</div>}
          {results.map((r, i) => (
            <button key={r.key} id={`pr-${i}`} data-i={i} role="option" aria-selected={i === active} className={i === active ? 'on' : ''}
              onMouseMove={() => setActive(i)} onClick={() => choose(r)}>
              <span className="kind-dot" style={{ background: KIND_COLORS[r.kind] || 'var(--muted)' }} />
              <span className="pr-main"><b>{r.title}</b><small>{r.sub}</small></span>
              <span className="pr-kind">{r.kind === 'action' ? <Moon size={12} /> : r.kind}</span>
              {i === active ? <CornerDownLeft size={13} /> : <ArrowRight size={13} className="dim" />}
            </button>
          ))}
          {q && results.length === 0 && <div className="palette-empty">Nothing matches “{q}”.</div>}
        </div>
        <div className="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span>{all.length - NAV.length - 1} items indexed</span></div>
      </motion.div>
    </motion.div>
  );
}
