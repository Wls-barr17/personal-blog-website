import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Play } from 'lucide-react';
import { usePublished } from '../lib/store';
import { formatDate, relativeDay, todayISO } from '../lib/utils';
import { BlockHead, Reveal, Stars, Ticker } from '../components/ui';
import Robot from '../components/Robot';
import { KIND_COLORS, type GraphNode } from '../lib/kinds';
import { DAILY_META } from './Daily';
import { useT } from '../lib/i18n';

const KnowledgeGraph = lazy(() => import('../components/KnowledgeGraph'));

function useCountUp(target: number, ms = 1200) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) { setV(target); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const p = Math.max(0, Math.min(1, (t - t0) / ms)); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return v;
}
function Count({ n, label }: { n: number; label: string }) { const v = useCountUp(n); const t = useT(); return <span className="hero-count"><b>{v}</b>{t(label)}</span>; }

const ABOUT = {
  photo: '/images/wilson.jpeg',
  lead: 'Curious about what happens under the hood.',
  body: "I'm Wilson, a Software Engineering student at Universidad Manuela Beltrán in Colombia. I design backends, ship mobile apps and experiment with AI — always with clean, maintainable architecture in mind.",
  body2: 'I enjoy understanding how systems work internally, designing clear solutions and steadily sharpening my problem-solving. This notebook is where I write down what I learn, read and build.',
  does: [
    { t: 'Backend & APIs', b: 'REST APIs with Java and Spring Boot, JPA/Hibernate and persistence on MySQL, PostgreSQL and Supabase.' },
    { t: 'Mobile apps', b: 'Android apps with Kotlin, Jetpack Compose, Room and Retrofit following MVVM.' },
    { t: 'Computer vision & AI', b: 'Detection and tracking pipelines with Python, YOLOv8, OpenCV and DeepSORT.' },
  ],
  facts: [['Based in', 'Colombia'], ['Studying', 'B.S. Software Eng.'], ['Coding since', '2023'], ['Currently', 'Freelance dev']],
};

export default function Home({ playVideo }: { playVideo: (v: any) => void }) {
  const pub = usePublished();
  const t = useT();
  const nav = useNavigate();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const robotY = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 90]);
  const heroFade = useTransform(scrollY, [0, 500], [1, reduce ? 1 : .35]);

  const today = pub.daily[0];
  const moreDaily = pub.daily.slice(1, 5);
  const lead = pub.posts.find(p => p.featured) ?? pub.posts[0];
  const otherPosts = pub.posts.filter(p => p.id !== lead?.id).slice(0, 4);
  const featuredVideo = pub.videos.find(v => v.featured) ?? pub.videos[0];
  const otherVideos = pub.videos.filter(v => v.id !== featuredVideo?.id).slice(0, 3);
  const projects = [...pub.projects].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (a.pinOrder || 9) - (b.pinOrder || 9)).slice(0, 3);
  const total = pub.posts.length + pub.daily.length + pub.papers.length + pub.recommendations.length;

  const nodes = useMemo<GraphNode[]>(() => [
    ...pub.posts.map(p => ({ id: p.id, label: p.title, kind: 'article', href: `/blog/${p.slug}`, tags: p.tags })),
    ...pub.daily.map(d => ({ id: d.id, label: d.title, kind: 'daily', href: `/daily#${d.id}`, tags: d.tags })),
    ...pub.papers.map(p => ({ id: p.id, label: p.title, kind: 'paper', href: `/papers#${p.id}`, tags: p.tags })),
    ...pub.recommendations.map(r => ({ id: r.id, label: r.title, kind: 'pick', href: `/picks#${r.id}`, tags: r.tags })),
    ...pub.notes.map(n => ({ id: n.id, label: n.title, kind: 'note', href: `/notes#${n.id}`, tags: n.tags })),
  ], [pub]);

  const words = ['Build.', 'Read.', 'Write it'];

  return (
    <main className="landing">
      {/* ================= HERO ================= */}
      <section className="hero wrap">
        <motion.div className="hero-copy" style={{ opacity: heroFade }}>
          <motion.span className="kicker" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>{formatDate(todayISO(), 'long')} · {t('Today’s edition')}</motion.span>
          <h1 className="hero-title">
            {words.map((w, i) => (
              <motion.span key={w} className="hw" initial={reduce ? false : { opacity: 0, y: 50, rotateX: -70 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: .1 + i * .12, duration: .8, ease: [.2, .7, .2, 1] }}>{t(w)}</motion.span>
            ))}
            <motion.em className="hw red" initial={reduce ? false : { opacity: 0, y: 50, rotateX: -70 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: .46, duration: .8, ease: [.2, .7, .2, 1] }}>{t('down.')}</motion.em>
          </h1>
          <motion.p className="hero-lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 }}>
            {t('A personal newspaper by')} <b>Wilson Barrera</b>, {t('software engineer. A daily briefing of what I learn, the papers I read, the things I recommend and the projects I build.')}
          </motion.p>
          <motion.div className="hero-cta" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75 }}>
            <Link to="/daily" className="btn primary">{t('Read today’s Daily')} <ArrowRight size={15} /></Link>
            <Link to="/blog" className="btn ghost">{t('Latest articles')}</Link>
          </motion.div>
          {total > 0 && (
            <motion.div className="hero-counts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .9 }}>
              <Count n={pub.daily.length} label="daily entries" />
              <Count n={pub.posts.length} label="articles" />
              <Count n={pub.papers.length} label="papers" />
              <Count n={pub.recommendations.length} label="picks" />
            </motion.div>
          )}
        </motion.div>
        <motion.div className="hero-art" style={{ y: robotY }} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .25, duration: 1, ease: [.2, .7, .2, 1] }}>
          <div className="hero-disc" aria-hidden="true" />
          <Robot />
        </motion.div>
        <a href="#today" className="scroll-cue" aria-label={t('Scroll to today’s Daily')}><ArrowDown size={16} /></a>
      </section>

      <div className="wrap"><Ticker label="Latest" items={pub.daily.slice(0, 8).map(d => ({ key: d.id, text: d.title, to: `/daily#${d.id}` }))} /></div>

      {/* ================= TODAY'S DAILY ================= */}
      <section id="today" className="wrap band">
        <BlockHead title="The Daily" to="/daily" more="Full briefing" />
        {today ? (
          <div className="daily-feature">
            <Reveal className="df-photo">
              <Link to={`/daily#${today.id}`}>
                {today.image ? <figure><img src={today.image} alt="" /></figure> : (
                  <div className="df-placeholder"><Robot className="mini" /><span>{formatDate(today.date, 'long')}</span></div>
                )}
              </Link>
            </Reveal>
            <Reveal className="df-copy" delay={.1}>
              <span className="kicker" style={{ color: DAILY_META[today.kind]?.color }}>{t(DAILY_META[today.kind]?.label ?? '')} · {relativeDay(today.date)}</span>
              <Link to={`/daily#${today.id}`}><h2 className="headline xl">{today.title}</h2></Link>
              {today.text && <p className="deck">{today.text}</p>}
              {today.url && <a className="source" href={today.url} target="_blank" rel="noreferrer">{today.source || t('Source')} <ArrowUpRight size={12} /></a>}
              {moreDaily.length > 0 && (
                <ul className="df-more">
                  {moreDaily.map(d => (
                    <li key={d.id}><Link to={`/daily#${d.id}`}><span className="kicker" style={{ color: DAILY_META[d.kind]?.color }}>{t(DAILY_META[d.kind]?.label ?? '')} · {relativeDay(d.date)}</span><strong>{d.title}</strong></Link></li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        ) : (
          <Reveal className="soon">
            <Robot className="mini" />
            <div><span className="kicker">{t('Coming soon')}</span><h3 className="headline">{t('Today’s entry is on its way.')}</h3><p className="summary">{t('The daily briefing will show up here: one photo, one idea, every day.')}</p></div>
          </Reveal>
        )}
      </section>

      {/* ================= RECENT ARTICLES ================= */}
      <section className="wrap band">
        <BlockHead title="Recent Articles" to="/blog" />
        {lead ? (
          <div className="articles-band">
            <Reveal as="article" className="ab-lead">
              <Link to={`/blog/${lead.slug}`}>
                {lead.cover && <figure><img src={lead.cover} alt="" /></figure>}
                <span className="kicker">{lead.category || t('Article')}</span>
                <h2 className="headline xl">{lead.title}</h2>
                {lead.excerpt && <p className="deck">{lead.excerpt}</p>}
                <span className="byline">{t('By Wilson Barrera')} · {formatDate(lead.date)} · {t('{n} min read', { n: lead.minutes })}</span>
              </Link>
            </Reveal>
            <div className="ab-list">
              {otherPosts.map((p, i) => (
                <Reveal key={p.id} as="article" delay={i * .06} className="ab-item">
                  <Link to={`/blog/${p.slug}`}>
                    <div><span className="kicker">{p.category}</span><h3 className="headline">{p.title}</h3><span className="byline">{formatDate(p.date)} · {t('{n} min', { n: p.minutes })}</span></div>
                    {p.cover && <figure><img src={p.cover} alt="" loading="lazy" /></figure>}
                  </Link>
                </Reveal>
              ))}
              {otherPosts.length === 0 && <p className="muted small">{t('More stories soon.')}</p>}
            </div>
          </div>
        ) : (
          <Reveal className="soon"><div><span className="kicker">{t('Coming soon')}</span><h3 className="headline">{t('The first article is being written.')}</h3></div></Reveal>
        )}
      </section>

      {/* ================= FEATURED VIDEOS ================= */}
      <section className="video-band">
        <div className="wrap">
          <BlockHead title="Featured Videos" to="/videos" />
          {featuredVideo ? (
            <div className="vb-grid">
              <Reveal className="vb-main">
                <button onClick={() => playVideo(featuredVideo)}>
                  <figure><img src={featuredVideo.thumbnail || `https://img.youtube.com/vi/${featuredVideo.youtubeId}/hqdefault.jpg`} alt="" /><span className="play big"><Play size={24} fill="currentColor" /></span></figure>
                  <h3 className="headline">{featuredVideo.title}</h3>
                  {featuredVideo.description && <p className="summary">{featuredVideo.description}</p>}
                </button>
              </Reveal>
              <div className="vb-list">
                {otherVideos.map((v, i) => (
                  <Reveal key={v.id} delay={i * .06}>
                    <button onClick={() => playVideo(v)} className="vb-item">
                      <figure><img src={v.thumbnail || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" /><span className="play"><Play size={14} fill="currentColor" /></span></figure>
                      <span><strong>{v.title}</strong>{v.category && <small>{v.category}</small>}</span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
          ) : (
            <Reveal className="soon dark"><Play size={26} /><div><span className="kicker light">{t('Coming soon')}</span><h3 className="headline">{t('Videos worth watching will be featured here.')}</h3></div></Reveal>
          )}
        </div>
      </section>

      {/* ================= WHO I AM ================= */}
      <section className="wrap band about">
        <BlockHead title="Who I Am" />
        <div className="about-grid">
          <Reveal className="about-photo">
            <figure><img src={ABOUT.photo} alt="Wilson Barrera" loading="lazy" /></figure>
            <span className="caption">{t('Wilson Barrera · Software engineer, Colombia')}</span>
          </Reveal>
          <Reveal className="about-copy" delay={.1}>
            <h2 className="about-lead">{t(ABOUT.lead)}</h2>
            <p className="dropcap-p">{t(ABOUT.body)}</p>
            <p>{t(ABOUT.body2)}</p>
            <dl className="facts">{ABOUT.facts.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{t(v)}</dd></div>)}</dl>
            <div className="about-links">
              <a href="https://github.com/Wls-barr17" target="_blank" rel="noreferrer" className="btn ghost small"><Github size={14} /> GitHub</a>
              <a href="https://www.linkedin.com/in/wilson-bbarrera" target="_blank" rel="noreferrer" className="btn ghost small"><Linkedin size={14} /> LinkedIn</a>
            </div>
          </Reveal>
        </div>
        <div className="cols-3 ruled does">
          {ABOUT.does.map((d, i) => (
            <Reveal key={d.t} delay={i * .06}><span className="does-num">0{i + 1}</span><h3 className="headline">{t(d.t)}</h3><p className="summary">{t(d.b)}</p></Reveal>
          ))}
        </div>
      </section>

      {/* ================= PROJECTS ================= */}
      {projects.length > 0 && (
        <section className="wrap band">
          <BlockHead title="Projects" to="/projects" />
          <div className="cols-3 ruled">
            {projects.map((p, i) => (
              <Reveal key={p.id} as="article" delay={i * .06} className="project-sm">
                <Link to={`/projects#${p.id}`}>
                  {p.coverImage && <figure><img src={p.coverImage} alt="" loading="lazy" /></figure>}
                  <span className="kicker">{t(p.progress)}</span>
                  <h3 className="headline">{p.title}</h3>
                  <p className="summary">{p.description}</p>
                  <span className="byline">{p.technologies.join(' · ')}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ================= PAPERS + PICKS ================= */}
      {pub.papers.length > 0 && (
        <section className="wrap band">
          <BlockHead title="Reading Room" to="/papers" />
          <div className="cols-3 ruled">
            {pub.papers.slice(0, 3).map((p, i) => (
              <Reveal key={p.id} as="article" delay={i * .06}>
                <Link to={`/papers#${p.id}`}>
                  <span className="kicker">{t(p.readingStatus === 'reading' ? 'Now reading' : p.readingStatus === 'read' ? 'Read' : 'To read')}{p.venue && ` · ${p.venue} ${p.year}`}</span>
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
        <section className="wrap band">
          <BlockHead title="Recommended" to="/picks" />
          <div className="cols-4 ruled">
            {pub.recommendations.slice(0, 4).map((r, i) => (
              <Reveal key={r.id} as="article" delay={i * .05}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  <span className="kicker">{t(r.kind)}</span>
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

      {pub.notes.length > 0 && (
        <section className="wrap band">
          <BlockHead title="Notes & Margins" to="/notes" />
          <div className="cols-3 ruled">
            {pub.notes.slice(0, 3).map((n, i) => (
              <Reveal key={n.id} delay={i * .05} className="note-sm"><Link to={`/notes#${n.id}`}><strong>{n.title}</strong><p>{n.text}</p></Link></Reveal>
            ))}
          </div>
        </section>
      )}

      {nodes.length >= 6 && (
        <section className="wrap band">
          <BlockHead title="Map of Ideas" />
          <Reveal className="graph-panel">
            <div className="graph-copy">
              <span className="kicker light">{t('Interactive')}</span>
              <h3>{t('Everything published, connected by shared topics.')}</h3>
              <p>{t('Drag to rotate. Hover a point to read its title, click to open it.')}</p>
              <div className="graph-legend">{Object.entries(KIND_COLORS).filter(([k]) => k !== 'project' && k !== 'video').map(([k, c]) => <span key={k}><i style={{ background: c }} />{t(k)}</span>)}</div>
            </div>
            <div className="graph-stage"><Suspense fallback={null}><KnowledgeGraph nodes={nodes} onSelect={href => nav(href)} /></Suspense></div>
          </Reveal>
        </section>
      )}
    </main>
  );
}
