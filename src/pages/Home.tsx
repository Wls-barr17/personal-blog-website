import { lazy, Suspense, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Github, Play } from 'lucide-react';
import { usePublished } from '../lib/store';
import { formatDate, relativeDay } from '../lib/utils';
import { BlockHead, Reveal, Stars, Ticker } from '../components/ui';
import { KIND_COLORS, type GraphNode } from '../lib/kinds';
import { DAILY_META } from './Daily';
import type { Post } from '../lib/types';

const KnowledgeGraph = lazy(() => import('../components/KnowledgeGraph'));

function Byline({ post }: { post: Post }) {
  return <span className="byline">By Wilson Barrera · {formatDate(post.date)} · {post.minutes} min read</span>;
}

export default function Home({ playVideo }: { playVideo: (v: any) => void }) {
  const pub = usePublished();
  const nav = useNavigate();

  const lead = pub.posts.find(p => p.featured) ?? pub.posts[0];
  const secondary = pub.posts.filter(p => p.id !== lead?.id).slice(0, 3);
  const morePosts = pub.posts.filter(p => p.id !== lead?.id).slice(3, 7);
  const briefing = pub.daily.slice(0, 6);
  const projects = [...pub.projects].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (a.pinOrder || 9) - (b.pinOrder || 9)).slice(0, 3);

  const nodes = useMemo<GraphNode[]>(() => [
    ...pub.posts.map(p => ({ id: p.id, label: p.title, kind: 'article', href: `/blog/${p.slug}`, tags: p.tags })),
    ...pub.daily.map(d => ({ id: d.id, label: d.title, kind: 'daily', href: `/daily#${d.id}`, tags: d.tags })),
    ...pub.papers.map(p => ({ id: p.id, label: p.title, kind: 'paper', href: `/papers#${p.id}`, tags: p.tags })),
    ...pub.recommendations.map(r => ({ id: r.id, label: r.title, kind: 'pick', href: `/picks#${r.id}`, tags: r.tags })),
    ...pub.notes.map(n => ({ id: n.id, label: n.title, kind: 'note', href: `/notes#${n.id}`, tags: n.tags })),
  ], [pub]);

  const nothingWritten = !pub.posts.length && !pub.daily.length && !pub.papers.length && !pub.recommendations.length && !pub.notes.length && !pub.videos.length;

  return (
    <main className="front wrap">
      <Ticker label="Latest" items={pub.daily.slice(0, 8).map(d => ({ key: d.id, text: d.title, to: `/daily#${d.id}` }))} />

      {nothingWritten ? (
        <Reveal className="first-edition">
          <span className="kicker">Vol. I · First edition</span>
          <h1>The first story is still being written.</h1>
          <p>Articles, daily notes, papers and recommendations will appear here as soon as they are published.</p>
          <div className="first-sections">{['Daily', 'Articles', 'Papers', 'Picks', 'Notes'].map(s => <span key={s}>{s}</span>)}</div>
        </Reveal>
      ) : (
        <section className="lead-grid">
          <div className="col-lead">
            {lead ? (
              <Reveal as="article" className="lead-story">
                <Link to={`/blog/${lead.slug}`}>
                  {lead.cover && <figure className="lead-figure"><img src={lead.cover} alt="" /></figure>}
                  <span className="kicker">{lead.category || 'Article'}</span>
                  <h1 className="headline xl">{lead.title}</h1>
                  {lead.excerpt && <p className="deck">{lead.excerpt}</p>}
                  <Byline post={lead} />
                </Link>
              </Reveal>
            ) : briefing[0] && (
              <Reveal as="article" className="lead-story">
                <Link to={`/daily#${briefing[0].id}`}>
                  <span className="kicker">Today · {DAILY_META[briefing[0].kind]?.label}</span>
                  <h1 className="headline xl">{briefing[0].title}</h1>
                  {briefing[0].text && <p className="deck">{briefing[0].text}</p>}
                </Link>
              </Reveal>
            )}
            {morePosts.length > 0 && (
              <div className="more-stories">
                {morePosts.map((p, i) => (
                  <Reveal key={p.id} as="article" delay={i * .05} className="story-sm">
                    <Link to={`/blog/${p.slug}`}><span className="kicker">{p.category}</span><h3 className="headline">{p.title}</h3><span className="byline">{p.minutes} min read</span></Link>
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          {secondary.length > 0 && (
            <div className="col-second">
              {secondary.map((p, i) => (
                <Reveal key={p.id} as="article" delay={.08 + i * .06} className="story-md">
                  <Link to={`/blog/${p.slug}`}>
                    {p.cover && i === 0 && <figure><img src={p.cover} alt="" loading="lazy" /></figure>}
                    <span className="kicker">{p.category}</span>
                    <h2 className="headline">{p.title}</h2>
                    {p.excerpt && <p className="summary">{p.excerpt}</p>}
                    <span className="byline">{p.minutes} min read</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}

          <aside className="col-brief">
            <div className="brief-head"><h2>The Daily Briefing</h2><Link to="/daily" className="more">All ›</Link></div>
            {briefing.length === 0 && <p className="muted small">No entries yet.</p>}
            <ol>
              {briefing.map((d, i) => {
                const M = DAILY_META[d.kind] ?? DAILY_META.thought;
                return (
                  <Reveal key={d.id} delay={.1 + i * .05}>
                    <li>
                      <Link to={`/daily#${d.id}`}>
                        <span className="brief-meta"><b style={{ color: M.color }}>{M.label}</b> · {relativeDay(d.date)}</span>
                        <strong>{d.title}</strong>
                        {d.text && <p>{d.text}</p>}
                      </Link>
                    </li>
                  </Reveal>
                );
              })}
            </ol>
          </aside>
        </section>
      )}

      {pub.papers.length > 0 && (
        <section className="block">
          <BlockHead title="Reading Room" to="/papers" />
          <div className="cols-3 ruled">
            {pub.papers.slice(0, 3).map((p, i) => (
              <Reveal key={p.id} as="article" delay={i * .06} className="paper-sm">
                <Link to={`/papers#${p.id}`}>
                  <span className="kicker">{p.readingStatus === 'reading' ? 'Now reading' : p.readingStatus === 'read' ? 'Read' : 'To read'}{p.venue && ` · ${p.venue} ${p.year}`}</span>
                  <h3 className="headline">{p.title}</h3>
                  {p.authors && <span className="byline">{p.authors}</span>}
                  {p.tldr && <p className="summary">{p.tldr}</p>}
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {pub.recommendations.length > 0 && (
        <section className="block">
          <BlockHead title="Recommended" to="/picks" />
          <div className="cols-4 ruled">
            {pub.recommendations.slice(0, 4).map((r, i) => (
              <Reveal key={r.id} as="article" delay={i * .05} className="pick-sm">
                <a href={r.url} target="_blank" rel="noreferrer">
                  <span className="kicker">{r.kind}</span>
                  <h3 className="headline">{r.title}</h3>
                  <span className="byline">{r.creator}</span>
                  {r.why && <p className="summary">{r.why}</p>}
                  <Stars value={r.rating} />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="block">
          <BlockHead title="Projects" to="/projects" />
          <div className="cols-3 ruled">
            {projects.map((p, i) => (
              <Reveal key={p.id} as="article" delay={i * .06} className="project-sm">
                <Link to={`/projects#${p.id}`}>
                  {p.coverImage && <figure><img src={p.coverImage} alt="" loading="lazy" /></figure>}
                  <span className="kicker">{p.progress}</span>
                  <h3 className="headline">{p.title}</h3>
                  <p className="summary">{p.description}</p>
                  <span className="byline">{p.technologies.join(' · ')}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {(pub.notes.length > 0 || pub.videos.length > 0) && (
        <section className="block split-2">
          {pub.notes.length > 0 && (
            <div>
              <BlockHead title="Notes & Margins" to="/notes" />
              {pub.notes.slice(0, 3).map((n, i) => (
                <Reveal key={n.id} delay={i * .05} className="note-sm">
                  <Link to={`/notes#${n.id}`}><strong>{n.title}</strong><p>{n.text}</p></Link>
                </Reveal>
              ))}
            </div>
          )}
          {pub.videos.length > 0 && (
            <div>
              <BlockHead title="Watch" to="/videos" />
              {pub.videos.slice(0, 1).map(v => (
                <button key={v.id} className="video-feature" onClick={() => playVideo(v)}>
                  <figure><img src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" /><span className="play"><Play size={18} fill="currentColor" /></span></figure>
                  <h3 className="headline">{v.title}</h3>
                  {v.description && <p className="summary">{v.description}</p>}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {nodes.length >= 6 && (
        <section className="block">
          <BlockHead title="Map of Ideas" />
          <Reveal className="graph-panel">
            <div className="graph-copy">
              <span className="kicker light">Interactive</span>
              <h3>Everything published, connected by shared topics.</h3>
              <p>Drag to rotate. Hover a point to read its title, click to open it.</p>
              <div className="graph-legend">{Object.entries(KIND_COLORS).filter(([k]) => k !== 'project' && k !== 'video').map(([k, c]) => <span key={k}><i style={{ background: c }} />{k}</span>)}</div>
            </div>
            <div className="graph-stage">
              <Suspense fallback={null}><KnowledgeGraph nodes={nodes} onSelect={href => nav(href)} /></Suspense>
            </div>
          </Reveal>
        </section>
      )}

      {pub.projects.some(p => p.githubUrl) && (
        <p className="colophon"><Github size={14} /> Source code for every project lives on <a href="https://github.com/Wls-barr17" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a></p>
      )}
    </main>
  );
}
