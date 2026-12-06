import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Github, Play } from 'lucide-react';
import { usePublished } from '../lib/store';
import type { PaperStatus, RecKind } from '../lib/types';
import { formatDate, matches, relativeDay } from '../lib/utils';
import { useHashFocus } from '../lib/useHashFocus';
import { Empty, Reveal, SectionFront, Stars, Tabs } from '../components/ui';
import { useT } from '../lib/i18n';

/* ---------- Papers ---------- */
const PAPER_STATUS: Record<PaperStatus, string> = { reading: 'Now reading', read: 'Read', 'to-read': 'To read' };

export function Papers() {
  const { papers } = usePublished();
  const t = useT();
  useHashFocus([papers.length]);
  const [st, setSt] = useState('All');
  const [q, setQ] = useState('');
  const opts = ['All', 'Now reading', 'Read', 'To read'];
  const list = papers.filter(p => (st === 'All' || PAPER_STATUS[p.readingStatus] === st) && matches(q, p.title, p.authors, p.tldr, p.takeaway ?? '', p.tags, p.venue));
  return (
    <main className="wrap page">
      <SectionFront kicker="Research" title="The Reading Room"><p>{t('Papers, with a short summary and what each one is useful for.')}</p></SectionFront>
      {papers.length > 0 && (
        <div className="toolbar">
          <Tabs options={opts} value={st} onChange={setSt} />
          <input className="search-input" placeholder={t('Title, author, topic')} value={q} onChange={e => setQ(e.target.value)} aria-label={t('Search papers')} />
        </div>
      )}
      <div className="papers-list">
        {list.map((p, i) => (
          <Reveal key={p.id} as="article" delay={(i % 3) * .04} className="paper-entry">
            <div id={p.id}>
              <div className="paper-side">
                <span className={`status-tag s-${p.readingStatus}`}>{t(PAPER_STATUS[p.readingStatus])}</span>
                {(p.venue || p.year) && <span className="venue">{p.venue} {p.year}</span>}
                <Stars value={p.rating} />
              </div>
              <div className="paper-main">
                <h2 className="headline">{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h2>
                {p.authors && <span className="byline">{p.authors}</span>}
                {p.tldr && <p><b className="label">{t('In short.')}</b> {p.tldr}</p>}
                {p.takeaway && <p><b className="label">{t('Takeaway.')}</b> {p.takeaway}</p>}
                <div className="entry-meta">
                  {p.tags.map(t => <span key={t} className="tag">#{t}</span>)}
                  {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="source">{t('Read the paper')} <ExternalLink size={11} /></a>}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      {papers.length === 0 && <Empty title="No papers yet." />}
      {papers.length > 0 && list.length === 0 && <Empty title="No papers match." />}
    </main>
  );
}

/* ---------- Recommendations ---------- */
const REC_LABEL: Record<RecKind, string> = { book: 'Books', tool: 'Tools', course: 'Courses', podcast: 'Podcasts', repo: 'Repositories', article: 'Reads' };

export function Picks() {
  const { recommendations } = usePublished();
  const t = useT();
  useHashFocus([recommendations.length]);
  const groups = useMemo(() => {
    const m = new Map<string, typeof recommendations>();
    recommendations.forEach(r => { const k = REC_LABEL[r.kind] || r.kind; m.set(k, [...(m.get(k) || []), r]); });
    return [...m.entries()];
  }, [recommendations]);
  return (
    <main className="wrap page">
      <SectionFront kicker="Recommendations" title="Worth Your Time"><p>{t('Books, tools, courses, repositories and podcasts, each with a line on why.')}</p></SectionFront>
      {groups.map(([label, items]) => (
        <section key={label} className="block">
          <div className="block-head"><h2>{t(label)}</h2></div>
          <div className="cols-3 ruled">
            {items.map((r, i) => (
              <Reveal key={r.id} as="article" delay={(i % 3) * .05} className="pick-entry">
                <a id={r.id} href={r.url} target="_blank" rel="noreferrer">
                  <span className="pick-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="headline">{r.title}</h3>
                  {r.creator && <span className="byline">{r.creator}</span>}
                  {r.why && <p className="summary">{r.why}</p>}
                  <span className="pick-foot"><Stars value={r.rating} /><ArrowUpRight size={14} /></span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      ))}
      {recommendations.length === 0 && <Empty title="No recommendations yet." />}
    </main>
  );
}

/* ---------- Projects ---------- */
export function Projects() {
  const { projects } = usePublished();
  const t = useT();
  useHashFocus([projects.length]);
  return (
    <main className="wrap page">
      <SectionFront kicker="Workshop" title="Projects"><p>{t('Things I have built and am building.')}</p></SectionFront>
      <div className="cols-3 ruled projects">
        {projects.map((p, i) => (
          <Reveal key={p.id} as="article" delay={(i % 3) * .06} className="project-entry">
            <div id={p.id}>
              {p.coverImage && <figure><img src={p.coverImage} alt="" loading="lazy" /></figure>}
              <span className="kicker">{t(p.progress)}</span>
              <h2 className="headline">{p.title}</h2>
              <p className="summary">{p.description}</p>
              <span className="byline">{p.technologies.join(' · ')}</span>
              <div className="project-links">
                {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer"><Github size={13} /> {t('Code')}</a>}
                {p.demoUrl && p.demoUrl !== '#' && <a href={p.demoUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={13} /> {t('Live')}</a>}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      {projects.length === 0 && <Empty title="No projects yet." />}
    </main>
  );
}

/* ---------- Videos ---------- */
export function Videos({ playVideo }: { playVideo: (v: any) => void }) {
  const { videos } = usePublished();
  const t = useT();
  return (
    <main className="wrap page">
      <SectionFront kicker="Watch" title="Videos"><p>{t('Talks and videos worth watching.')}</p></SectionFront>
      <div className="cols-3 ruled">
        {videos.map((v, i) => (
          <Reveal key={v.id} as="article" delay={(i % 3) * .06}>
            <button className="video-feature" onClick={() => playVideo(v)}>
              <figure><img src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" /><span className="play"><Play size={18} fill="currentColor" /></span></figure>
              {v.category && <span className="kicker">{v.category}</span>}
              <h3 className="headline">{v.title}</h3>
              {v.description && <p className="summary">{v.description}</p>}
              <span className="byline">{formatDate(v.date)}</span>
            </button>
          </Reveal>
        ))}
      </div>
      {videos.length === 0 && <Empty title="No videos yet." />}
    </main>
  );
}

/* ---------- Notes ---------- */
export function Notes() {
  const { notes } = usePublished();
  const t = useT();
  useHashFocus([notes.length]);
  return (
    <main className="wrap page">
      <SectionFront kicker="Opinion & asides" title="Notes & Margins"><p>{t('Short thoughts that do not need a whole article.')}</p></SectionFront>
      <div className="notes-columns">
        {notes.map((n, i) => (
          <Reveal key={n.id} as="article" delay={(i % 3) * .05} className="note-entry">
            <div id={n.id}>
              <span className="kicker">{relativeDay(n.date)}</span>
              <h3 className="headline">{n.title}</h3>
              <p>{n.text}</p>
              <div className="entry-meta">{n.tags.map(t => <span key={t} className="tag">#{t}</span>)}</div>
            </div>
          </Reveal>
        ))}
      </div>
      {notes.length === 0 && <Empty title="No notes yet." />}
    </main>
  );
}

/* ---------- Topics ---------- */
export function Topics() {
  const pub = usePublished();
  const t = useT();
  useHashFocus();
  const index = useMemo(() => {
    const m = new Map<string, { title: string; href: string; kind: string }[]>();
    const add = (tags: string[], title: string, href: string, kind: string) => tags.forEach(t => m.set(t.toLowerCase(), [...(m.get(t.toLowerCase()) || []), { title, href, kind }]));
    pub.posts.forEach(p => add(p.tags, p.title, `/blog/${p.slug}`, 'Article'));
    pub.daily.forEach(d => add(d.tags, d.title, `/daily#${d.id}`, 'Daily'));
    pub.papers.forEach(p => add(p.tags, p.title, `/papers#${p.id}`, 'Paper'));
    pub.recommendations.forEach(r => add(r.tags, r.title, `/picks#${r.id}`, 'Pick'));
    pub.notes.forEach(n => add(n.tags, n.title, `/notes#${n.id}`, 'Note'));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [pub]);
  return (
    <main className="wrap page">
      <SectionFront kicker="Index" title="Topics"><p>{t('Every tag across the site, alphabetically.')}</p></SectionFront>
      <div className="topics-index">
        {index.map(([tag, v]) => (
          <section key={tag} id={tag} className="topic-entry">
            <h2>#{tag} <small>{v.length}</small></h2>
            {v.map((x, i) => <Link key={i} to={x.href}><span className="kicker">{t(x.kind)}</span>{x.title}</Link>)}
          </section>
        ))}
      </div>
      {index.length === 0 && <Empty title="No topics yet." />}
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
    <main className="wrap page">
      <SectionFront title={s.title}><p>{s.description}</p></SectionFront>
      <div className="prose">{s.content ? s.content.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <Empty title="Nothing here yet." />}</div>
    </main>
  );
}

export function NotFound() {
  const t = useT();
  return (
    <main className="wrap page notfound">
      <span className="kicker">{t('Error 404')}</span>
      <h1>{t('This page is not in today’s edition.')}</h1>
      <Link to="/" className="more">{t('Back to the front page')} ›</Link>
    </main>
  );
}
