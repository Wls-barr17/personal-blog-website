import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BookMarked, Calendar, FileText, Flame, Github, Hash, Lightbulb, Play, Sparkles, Zap } from 'lucide-react';
import { usePublished, useStore } from '../lib/store';
import { formatDate, relativeDay, streak, todayISO, toDay } from '../lib/utils';
import { Cover, Heatmap, Marquee, Reveal, Stars, Tilt } from '../components/ui';
import { KIND_COLORS, type GraphNode } from '../lib/kinds';
import { DAILY_META } from './Daily';

const KnowledgeGraph = lazy(() => import('../components/KnowledgeGraph'));

function useCountUp(target: number, ms = 1100) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) { setV(target); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / ms); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return v;
}

function Counter({ value, label, icon }: { value: number; label: string; icon: React.ReactNode }) {
  const n = useCountUp(value);
  return <div className="counter">{icon}<b>{n}</b><small>{label}</small></div>;
}

export default function Home({ playVideo }: { playVideo: (v: any) => void }) {
  const pub = usePublished();
  const { settings } = useStore();
  const nav = useNavigate();
  const reduce = useReducedMotion();

  const featured = pub.posts.find(p => p.featured) ?? pub.posts[0];
  const latestPosts = pub.posts.filter(p => p.id !== featured?.id).slice(0, 3);
  const pinned = [...pub.projects].filter(p => p.pinned).sort((a, b) => (a.pinOrder || 9) - (b.pinOrder || 9)).slice(0, 3);
  const today = todayISO();
  const todays = pub.daily.filter(d => toDay(d.date)?.getTime() === toDay(today)?.getTime());
  const dispatch = (todays.length ? todays : pub.daily).slice(0, 3);
  const nowReading = pub.papers.find(p => p.readingStatus === 'reading') ?? pub.papers[0];
  const allDates = [...pub.posts, ...pub.daily, ...pub.papers, ...pub.recommendations, ...pub.projects, ...pub.notes, ...pub.videos].map(x => x.date);
  const days = streak(pub.daily.map(d => d.date));
  const video = pub.videos.find(v => v.featured) ?? pub.videos[0];

  const nodes = useMemo<GraphNode[]>(() => [
    ...pub.posts.map(p => ({ id: p.id, label: p.title, kind: 'article', href: `/blog/${p.slug}`, tags: p.tags })),
    ...pub.daily.map(d => ({ id: d.id, label: d.title, kind: 'daily', href: `/daily#${d.id}`, tags: d.tags })),
    ...pub.papers.map(p => ({ id: p.id, label: p.title, kind: 'paper', href: `/papers#${p.id}`, tags: p.tags })),
    ...pub.recommendations.map(r => ({ id: r.id, label: r.title, kind: 'pick', href: `/picks#${r.id}`, tags: r.tags })),
    ...pub.projects.map(p => ({ id: p.id, label: p.title, kind: 'project', href: `/projects#${p.id}`, tags: p.technologies.map(t => t.toLowerCase()) })),
    ...pub.notes.map(n => ({ id: n.id, label: n.title, kind: 'note', href: `/notes#${n.id}`, tags: n.tags })),
    ...pub.videos.map(v => ({ id: v.id, label: v.title, kind: 'video', href: '/videos', tags: v.tags })),
  ], [pub]);

  const topics = Array.from(new Set([...pub.posts, ...pub.papers, ...pub.daily].flatMap(x => x.tags))).slice(0, 14);
  const headline = ['Build.', 'Read.', 'Write it', 'down.'];

  return (
    <main className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-copy">
          <motion.div className="live-pill" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <i className="pulse" /> <span className="mono">{formatDate(today, 'long')}</span>
            {days > 0 && <span className="streak"><Flame size={12} /> {days}-day streak</span>}
          </motion.div>
          <h1 className="hero-title">
            {headline.map((w, i) => (
              <motion.span key={w} className={i === 3 ? 'word grad' : 'word'} initial={reduce ? false : { opacity: 0, y: 40, rotateX: -80 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: .1 + i * .1, duration: .8, ease: [.2, .7, .2, 1] }}>{w}</motion.span>
            ))}
          </h1>
          <motion.p className="hero-lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55 }}>{settings.description}</motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .7 }}>
            <Link to="/daily" className="btn primary"><Zap size={15} /> Today’s log</Link>
            {featured && <Link to={`/blog/${featured.slug}`} className="btn ghost">Featured essay <ArrowRight size={15} /></Link>}
          </motion.div>
          <motion.div className="counters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .85 }}>
            <Counter value={pub.posts.length} label="articles" icon={<FileText size={14} />} />
            <Counter value={pub.papers.length} label="papers" icon={<BookMarked size={14} />} />
            <Counter value={pub.daily.length} label="daily logs" icon={<Calendar size={14} />} />
            <Counter value={pub.projects.length} label="projects" icon={<Github size={14} />} />
          </motion.div>
        </div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .2, duration: 1.1, ease: [.2, .7, .2, 1] }}>
          <div className="hero-halo" aria-hidden="true" />
          <Suspense fallback={<div className="graph-host graph-loading"><span /></div>}>
            <KnowledgeGraph nodes={nodes} onSelect={href => nav(href)} />
          </Suspense>
          <div className="graph-legend">
            {Object.entries(KIND_COLORS).map(([k, c]) => <span key={k}><i style={{ background: c }} />{k}</span>)}
          </div>
          <span className="graph-hint mono">drag · hover · click</span>
        </motion.div>
      </section>

      <Marquee items={topics.length ? topics.map(t => t.toUpperCase()) : ['ENGINEERING', 'PAPERS', 'PROJECTS', 'LEARNING']} />

      {/* BENTO */}
      <section className="bento">
        <Reveal className="b-dispatch">
          <Tilt className="card dispatch" max={3}>
            <div className="card-top"><span className="eyebrow"><i className="pulse green" />{todays.length ? 'Today’s dispatch' : 'Latest dispatch'}</span><Link to="/daily" className="link-arrow">Full log <ArrowUpRight size={14} /></Link></div>
            <ol className="dispatch-list">
              {dispatch.map((d, i) => {
                const M = DAILY_META[d.kind];
                return (
                  <motion.li key={d.id} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .08 }}>
                    <Link to={`/daily#${d.id}`}>
                      <span className="kind-badge" style={{ color: M.color, borderColor: M.color }}>{M.icon}{M.label}</span>
                      <b>{d.title}</b><p>{d.text}</p><small className="mono">{relativeDay(d.date)}</small>
                    </Link>
                  </motion.li>
                );
              })}
              {dispatch.length === 0 && <li className="muted">No entries yet — the first one starts the streak.</li>}
            </ol>
          </Tilt>
        </Reveal>

        {featured && (
          <Reveal className="b-featured" delay={.05}>
            <Tilt className="card featured" onClick={() => nav(`/blog/${featured.slug}`)}>
              {featured.cover ? <img className="cover" src={featured.cover} alt="" /> : <Cover seed={featured.id} />}
              <div className="featured-shade" />
              <div className="featured-copy">
                <span className="eyebrow"><Sparkles size={12} /> Featured essay · {featured.minutes} min</span>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className="read-more">Read it <ArrowRight size={14} /></span>
              </div>
            </Tilt>
          </Reveal>
        )}

        {nowReading && (
          <Reveal className="b-paper" delay={.1}>
            <Tilt className="card paper-card" onClick={() => nav(`/papers#${nowReading.id}`)}>
              <span className="eyebrow" style={{ color: KIND_COLORS.paper }}><BookMarked size={12} /> {nowReading.readingStatus === 'reading' ? 'Now reading' : 'Paper of the week'}</span>
              <h3>{nowReading.title}</h3>
              <small className="mono">{nowReading.authors} · {nowReading.venue} {nowReading.year}</small>
              <p>{nowReading.tldr}</p>
              <div className="paper-stack" aria-hidden="true"><i /><i /><i /></div>
            </Tilt>
          </Reveal>
        )}

        <Reveal className="b-streak" delay={.15}>
          <div className="card streak-card">
            <Flame size={22} className="flame" />
            <b className="big-num">{days}</b>
            <span>day streak</span>
            <small className="mono">{pub.daily.length} entries total</small>
          </div>
        </Reveal>

        <Reveal className="b-picks" delay={.1}>
          <div className="card picks-card">
            <div className="card-top"><span className="eyebrow" style={{ color: KIND_COLORS.pick }}><Lightbulb size={12} /> Recommended</span><Link to="/picks" className="link-arrow">All picks <ArrowUpRight size={14} /></Link></div>
            <div className="picks-list">
              {pub.recommendations.slice(0, 4).map(r => (
                <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="pick-row">
                  <span className="pick-kind">{r.kind}</span>
                  <span><b>{r.title}</b><small>{r.creator}</small></span>
                  <Stars value={r.rating} />
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className="b-latest" delay={.05}>
          <div className="card latest-card">
            <div className="card-top"><span className="eyebrow"><FileText size={12} /> Latest writing</span><Link to="/blog" className="link-arrow">Archive <ArrowUpRight size={14} /></Link></div>
            {latestPosts.map((p, i) => (
              <Link key={p.id} to={`/blog/${p.slug}`} className="latest-row">
                <span className="mono idx">0{i + 1}</span>
                <span><b>{p.title}</b><small>{p.category} · {formatDate(p.date)}</small></span>
                <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
        </Reveal>

        {video && (
          <Reveal className="b-video" delay={.1}>
            <button className="card video-card" onClick={() => playVideo(video)}>
              <img src={video.thumbnail || `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
              <span className="play"><Play size={18} fill="currentColor" /></span>
              <span className="video-cap"><small className="eyebrow">Watch</small><b>{video.title}</b></span>
            </button>
          </Reveal>
        )}
      </section>

      {/* PROJECTS */}
      {pinned.length > 0 && (
        <section className="block">
          <Reveal className="block-head">
            <span className="eyebrow">Pinned projects</span>
            <h2 className="display-sm">What I’m building</h2>
            <Link to="/projects" className="link-arrow">All projects <ArrowUpRight size={14} /></Link>
          </Reveal>
          <div className="project-row">
            {pinned.map((p, i) => (
              <Reveal key={p.id} delay={i * .08}>
                <Tilt className="card project-card" max={9} onClick={() => nav(`/projects#${p.id}`)}>
                  <div className="project-art">{p.coverImage ? <img src={p.coverImage} alt="" /> : <Cover seed={p.id + p.title} label={`0${i + 1}`} />}</div>
                  <div className="project-body">
                    <span className="progress-tag"><i className="pulse" /> {p.progress}</span>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                    <div className="tech">{p.technologies.slice(0, 4).map(t => <span key={t}>{t}</span>)}</div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ACTIVITY + NOTES */}
      <section className="block split">
        <Reveal className="card activity-card">
          <span className="eyebrow">Activity</span>
          <h2 className="display-sm">Small steps, every day.</h2>
          <Heatmap dates={allDates} weeks={26} />
        </Reveal>
        <Reveal className="card notes-card" delay={.1}>
          <div className="card-top"><span className="eyebrow" style={{ color: KIND_COLORS.note }}><Hash size={12} /> Quick notes</span><Link to="/notes" className="link-arrow">All <ArrowUpRight size={14} /></Link></div>
          {pub.notes.slice(0, 3).map(n => (
            <Link key={n.id} to={`/notes#${n.id}`} className="note-mini"><b>{n.title}</b><p>{n.text}</p></Link>
          ))}
        </Reveal>
      </section>

      <Reveal className="closing">
        <p className="display-quote">“If you are not stubborn, you will give up on experiments too soon. And if you are not flexible, you will pound your head against the wall.”</p>
        <cite>— Jeff Bezos</cite>
      </Reveal>
    </main>
  );
}
