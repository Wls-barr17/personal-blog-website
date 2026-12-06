import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookMarked, BookOpen, CheckCircle2, CircleDashed, Code2, ExternalLink, Github, Hash, Lightbulb, Loader, Play, Search } from 'lucide-react';
import { usePublished } from '../lib/store';
import type { PaperStatus, RecKind } from '../lib/types';
import { formatDate, matches, relativeDay } from '../lib/utils';
import { useHashFocus } from '../lib/useHashFocus';
import { Chips, Cover, Empty, PageHead, Reveal, Stars, Tilt } from '../components/ui';

/* ---------- Papers ---------- */
const PAPER_STATUS: Record<PaperStatus, { label: string; icon: JSX.Element }> = {
  reading: { label: 'Reading', icon: <Loader size={12} /> },
  read: { label: 'Read', icon: <CheckCircle2 size={12} /> },
  'to-read': { label: 'To read', icon: <CircleDashed size={12} /> },
};

export function Papers() {
  const { papers } = usePublished();
  useHashFocus([papers.length]);
  const [st, setSt] = useState('All');
  const [q, setQ] = useState('');
  const opts = ['All', 'Reading', 'Read', 'To read'];
  const counts = Object.fromEntries(opts.map(o => [o, o === 'All' ? papers.length : papers.filter(p => PAPER_STATUS[p.readingStatus]?.label === o).length]));
  const list = papers.filter(p => (st === 'All' || PAPER_STATUS[p.readingStatus]?.label === st) && matches(q, p.title, p.authors, p.tldr, p.takeaway ?? '', p.tags, p.venue));
  return (
    <main className="page">
      <PageHead eyebrow="Reading list" title="Papers, annotated." accent="#f472b6">
        <p>Research I read and how it changes what I build. Every paper gets a TL;DR and, when it earned one, a takeaway.</p>
      </PageHead>
      <div className="toolbar">
        <Chips options={opts} value={st} onChange={setSt} counts={counts} />
        <label className="search-input with-icon"><Search size={14} /><input placeholder="Title, author, topic…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search papers" /></label>
      </div>
      <div className="paper-grid">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * .06}>
            <Tilt className="card paper" max={4}>
              <article id={p.id}>
                <div className="paper-head">
                  <span className={`paper-status s-${p.readingStatus}`}>{PAPER_STATUS[p.readingStatus]?.icon}{PAPER_STATUS[p.readingStatus]?.label}</span>
                  <span className="mono venue">{p.venue} {p.year}</span>
                </div>
                <h3>{p.title}</h3>
                <small className="authors">{p.authors}</small>
                <div className="tldr"><span className="mono">TL;DR</span><p>{p.tldr}</p></div>
                {p.takeaway && <div className="takeaway"><Lightbulb size={13} /><p>{p.takeaway}</p></div>}
                <div className="paper-foot">
                  <Stars value={p.rating} />
                  <span className="tags">{p.tags.map(t => <span key={t} className="tag">#{t}</span>)}</span>
                  {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="link-arrow">Read paper <ExternalLink size={12} /></a>}
                </div>
              </article>
            </Tilt>
          </Reveal>
        ))}
      </div>
      {list.length === 0 && <Empty icon={<BookMarked size={22} />} title="No papers here yet" />}
    </main>
  );
}

/* ---------- Recommendations ---------- */
const REC_LABEL: Record<RecKind, string> = { book: 'Books', tool: 'Tools', course: 'Courses', podcast: 'Podcasts', repo: 'Repos', article: 'Reads' };

export function Picks() {
  const { recommendations } = usePublished();
  useHashFocus([recommendations.length]);
  const [k, setK] = useState('All');
  const opts = ['All', ...Array.from(new Set(recommendations.map(r => REC_LABEL[r.kind] || r.kind)))];
  const counts = Object.fromEntries(opts.map(o => [o, o === 'All' ? recommendations.length : recommendations.filter(r => (REC_LABEL[r.kind] || r.kind) === o).length]));
  const list = recommendations.filter(r => k === 'All' || (REC_LABEL[r.kind] || r.kind) === k);
  return (
    <main className="page">
      <PageHead eyebrow="Recommendations" title="Things worth your time." accent="#fbbf24">
        <p>Books, tools, courses, repos and podcasts I actually use or reread — with one line on why.</p>
      </PageHead>
      <div className="toolbar"><Chips options={opts} value={k} onChange={setK} counts={counts} /></div>
      <div className="pick-grid">
        {list.map((r, i) => (
          <Reveal key={r.id} delay={(i % 3) * .05}>
            <a id={r.id} href={r.url} target="_blank" rel="noreferrer" className="pick-link">
              <Tilt className="card pick" max={8}>
                <div className={`pick-visual kind-${r.kind}`}>
                  {r.kind === 'book' ? <div className="book3d"><div className="book-front"><span>{r.title}</span><small>{r.creator}</small></div><div className="book-side" /></div>
                    : <Cover seed={r.id + r.title} label={r.kind} />}
                </div>
                <div className="pick-body">
                  <span className="eyebrow">{r.kind} · {r.creator}</span>
                  <h3>{r.title}</h3>
                  <p>{r.why}</p>
                  <div className="pick-foot"><Stars value={r.rating} /><ArrowUpRight size={15} /></div>
                </div>
              </Tilt>
            </a>
          </Reveal>
        ))}
      </div>
      {list.length === 0 && <Empty icon={<Lightbulb size={22} />} title="No picks yet" />}
    </main>
  );
}

/* ---------- Projects ---------- */
export function Projects() {
  const { projects } = usePublished();
  useHashFocus([projects.length]);
  const [tech, setTech] = useState('All');
  const all = ['All', ...Array.from(new Set(projects.flatMap(p => p.technologies))).slice(0, 10)];
  const list = projects.filter(p => tech === 'All' || p.technologies.includes(tech));
  return (
    <main className="page">
      <PageHead eyebrow="Workshop" title="Things I’m building." accent="#a78bfa">
        <p>Side projects, experiments and shipped work — each one taught me something that ended up in the log.</p>
      </PageHead>
      <div className="toolbar"><Chips options={all} value={tech} onChange={setTech} /></div>
      <div className="projects-grid">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * .06}>
            <Tilt className="card project-card tall" max={7}>
              <article id={p.id}>
                <div className="project-art">{p.coverImage ? <img src={p.coverImage} alt="" loading="lazy" /> : <Cover seed={p.id + p.title} label={p.pinned ? 'PINNED' : undefined} />}</div>
                <div className="project-body">
                  <span className="progress-tag"><i className="pulse" /> {p.progress}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="tech">{p.technologies.map(t => <span key={t}>{t}</span>)}</div>
                  <div className="project-links">
                    {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer"><Github size={14} /> Source</a>}
                    {p.demoUrl && p.demoUrl !== '#' && <a href={p.demoUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={14} /> Live</a>}
                  </div>
                </div>
              </article>
            </Tilt>
          </Reveal>
        ))}
      </div>
      {list.length === 0 && <Empty icon={<Code2 size={22} />} title="No projects yet" />}
    </main>
  );
}

/* ---------- Videos ---------- */
export function Videos({ playVideo }: { playVideo: (v: any) => void }) {
  const { videos } = usePublished();
  return (
    <main className="page">
      <PageHead eyebrow="Library" title="Ideas in motion." accent="#f87171"><p>Talks and videos worth watching, with a note on why.</p></PageHead>
      <div className="video-grid">
        {videos.map((v, i) => (
          <Reveal key={v.id} delay={(i % 3) * .06}>
            <button className="card video-tile" onClick={() => playVideo(v)}>
              <div className="vt-thumb"><img src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" /><span className="play"><Play size={18} fill="currentColor" /></span></div>
              <div className="vt-body"><span className="eyebrow">{v.category} · {formatDate(v.date)}</span><h3>{v.title}</h3><p>{v.description}</p></div>
            </button>
          </Reveal>
        ))}
      </div>
      {videos.length === 0 && <Empty icon={<Play size={22} />} title="No videos yet" />}
    </main>
  );
}

/* ---------- Notes ---------- */
export function Notes() {
  const { notes } = usePublished();
  useHashFocus([notes.length]);
  return (
    <main className="page">
      <PageHead eyebrow="Scratchpad" title="Small discoveries." accent="#22d3ee"><p>Quick thoughts that don’t need a whole article.</p></PageHead>
      <div className="notes-masonry">
        {notes.map((n, i) => (
          <motion.article key={n.id} id={n.id} className="card note" initial={{ opacity: 0, y: 20, rotate: i % 2 ? 1 : -1 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * .06 }}>
            <span className="mono note-date">{relativeDay(n.date)}</span>
            <h3>{n.title}</h3>
            <p>{n.text}</p>
            <div>{n.tags.map(t => <span key={t} className="tag">#{t}</span>)}</div>
          </motion.article>
        ))}
      </div>
      {notes.length === 0 && <Empty icon={<Hash size={22} />} title="No notes yet" />}
    </main>
  );
}

/* ---------- Topics (tag cloud across everything) ---------- */
export function Topics() {
  const pub = usePublished();
  useHashFocus();
  const index = useMemo(() => {
    const m = new Map<string, { title: string; href: string; kind: string }[]>();
    const add = (tags: string[], title: string, href: string, kind: string) => tags.forEach(t => m.set(t.toLowerCase(), [...(m.get(t.toLowerCase()) || []), { title, href, kind }]));
    pub.posts.forEach(p => add(p.tags, p.title, `/blog/${p.slug}`, 'article'));
    pub.daily.forEach(d => add(d.tags, d.title, `/daily#${d.id}`, 'daily'));
    pub.papers.forEach(p => add(p.tags, p.title, `/papers#${p.id}`, 'paper'));
    pub.recommendations.forEach(r => add(r.tags, r.title, `/picks#${r.id}`, 'pick'));
    pub.notes.forEach(n => add(n.tags, n.title, `/notes#${n.id}`, 'note'));
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [pub]);
  const max = Math.max(1, ...index.map(([, v]) => v.length));
  return (
    <main className="page">
      <PageHead eyebrow="Idea map" title="Every thread, connected."><p>All tags across articles, papers, picks, notes and the daily log.</p></PageHead>
      <div className="tag-cloud">
        {index.map(([t, v], i) => (
          <motion.a key={t} href={`#${t}`} style={{ fontSize: `${.9 + (v.length / max) * 1.2}rem` }} initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * .02 }}>#{t}<sup>{v.length}</sup></motion.a>
        ))}
      </div>
      <div className="topic-sections">
        {index.map(([t, v]) => (
          <section key={t} id={t} className="card topic">
            <h3>#{t}</h3>
            {v.map((x, i) => <Link key={i} to={x.href} className="latest-row"><span><b>{x.title}</b><small>{x.kind}</small></span><ArrowUpRight size={14} /></Link>)}
          </section>
        ))}
      </div>
    </main>
  );
}

/* ---------- Custom sections created from the admin ---------- */
export function CustomSection() {
  const { slug } = useParams();
  const { sections } = usePublished();
  const s = sections.find(x => x.type === 'custom' && x.slug === slug);
  if (!s) return <NotFound />;
  return (
    <main className="page">
      <PageHead eyebrow="Collection" title={s.title}><p>{s.description}</p></PageHead>
      <div className="card prose-card">{s.content ? s.content.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <Empty icon={<BookOpen size={22} />} title="This collection starts here." />}</div>
    </main>
  );
}

export function NotFound() {
  return (
    <main className="page notfound">
      <motion.h1 className="display glitch" data-text="404" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }}>404</motion.h1>
      <p>This page wandered off the graph.</p>
      <Link to="/" className="btn primary">Back home</Link>
    </main>
  );
}
