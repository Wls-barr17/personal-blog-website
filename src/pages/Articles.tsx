import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, FileText, Link2, Search } from 'lucide-react';
import { usePublished, useStore } from '../lib/store';
import { formatDate, matches, withHeadingIds } from '../lib/utils';
import { Chips, Cover, Empty, PageHead, Reveal, Tilt } from '../components/ui';
import type { Post } from '../lib/types';

export function PostCard({ post, i, big }: { post: Post; i: number; big?: boolean }) {
  return (
    <Reveal delay={(i % 3) * .06} className={big ? 'post-cell big' : 'post-cell'}>
      <Link to={`/blog/${post.slug}`} className="post-link">
        <Tilt className="card post-card" max={5}>
          <div className="post-art">{post.cover ? <img src={post.cover} alt="" loading="lazy" /> : <Cover seed={post.id} />}</div>
          <div className="post-body">
            <span className="eyebrow">{post.category} · {formatDate(post.date)}</span>
            <h3>{post.title}</h3>
            <p>{post.excerpt}</p>
            <div className="post-foot"><span><Clock size={12} /> {post.minutes} min</span>{post.tags.slice(0, 3).map(t => <span className="tag" key={t}>#{t}</span>)}</div>
          </div>
        </Tilt>
      </Link>
    </Reveal>
  );
}

export function Articles() {
  const { posts } = usePublished();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const cats = ['All', ...Array.from(new Set(posts.map(p => p.category).filter(Boolean) as string[]))];
  const list = posts.filter(p => (cat === 'All' || p.category === cat) && matches(q, p.title, p.excerpt, p.content, p.tags, p.category ?? ''));
  return (
    <main className="page">
      <PageHead eyebrow="The archive" title="Long-form writing." accent="#60a5fa">
        <p>Essays, build logs and tutorials — the ideas from the daily log that deserved more room.</p>
      </PageHead>
      <div className="toolbar">
        <Chips options={cats} value={cat} onChange={setCat} />
        <label className="search-input with-icon"><Search size={14} /><input placeholder="Search articles…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search articles" /></label>
      </div>
      <div className="post-grid">{list.map((p, i) => <PostCard key={p.id} post={p} i={i} big={i === 0 && !q && cat === 'All'} />)}</div>
      {list.length === 0 && <Empty icon={<FileText size={22} />} title="No articles match">Try another word or category.</Empty>}
    </main>
  );
}

export function Article() {
  const { slug } = useParams();
  const { posts } = usePublished();
  const { notify, status } = useStore();
  const post = posts.find(p => p.slug === slug || p.id === slug);
  const body = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('');
  const { scrollYProgress } = useScroll({ target: body, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const { html, toc } = useMemo(() => withHeadingIds(post?.content || ''), [post?.content]);

  useEffect(() => { if (post) document.title = `${post.title} — Notebook`; return () => { document.title = 'Wilson Barrera — Notebook'; }; }, [post]);

  // Copy buttons on code blocks + scrollspy for the table of contents.
  useEffect(() => {
    const root = body.current; if (!root) return;
    root.querySelectorAll('pre').forEach(pre => {
      if (pre.querySelector('.copy-btn')) return;
      const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = 'Copy'; b.type = 'button';
      b.onclick = () => { navigator.clipboard?.writeText([...pre.childNodes].filter(n => n !== b).map(n => n.textContent).join('').trim()); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1400); };
      pre.appendChild(b);
    });
    const heads = [...root.querySelectorAll('h2[id], h3[id]')];
    const io = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); }, { rootMargin: '-20% 0px -70% 0px' });
    heads.forEach(h => io.observe(h));
    return () => io.disconnect();
  }, [html]);

  if (!post) {
    return <main className="page"><Empty icon={<FileText size={22} />} title={status === 'loading' ? 'Loading…' : 'Article not found'}><Link to="/blog" className="link-arrow">Back to articles</Link></Empty></main>;
  }

  const idx = posts.indexOf(post);
  const prev = posts[idx + 1], next = posts[idx - 1];
  const related = posts.filter(p => p.id !== post.id && (p.category === post.category || p.tags.some(t => post.tags.includes(t)))).slice(0, 3);
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); notify('Link copied'); } catch { notify('Copy the URL from the address bar'); } };

  return (
    <main className="article">
      <motion.div className="article-progress" style={{ scaleX: progress }} />
      <div className="article-top"><Link to="/blog" className="link-arrow back"><ArrowLeft size={14} /> All articles</Link><button className="link-arrow" onClick={share}><Link2 size={14} /> Copy link</button></div>
      <header className="article-head">
        <motion.span className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{post.category} · {formatDate(post.date, 'long')} · {post.minutes} min read</motion.span>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.2, .7, .2, 1] }}>{post.title}</motion.h1>
        <motion.p className="article-deck" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}>{post.excerpt}</motion.p>
        <div className="byline"><span className="avatar">WB</span><span><b>Wilson Barrera</b><small>Software engineer</small></span></div>
      </header>
      <motion.div className="article-cover" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15, duration: .8 }}>
        {post.cover ? <img src={post.cover} alt="" /> : <Cover seed={post.id} />}
      </motion.div>
      <div className="article-layout">
        <aside className="toc">
          {toc.length > 0 && <>
            <span className="eyebrow">On this page</span>
            {toc.map(t => <a key={t.id} href={`#${t.id}`} className={`${t.level === 3 ? 'sub' : ''} ${active === t.id ? 'on' : ''}`}
              onClick={e => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{t.text}</a>)}
          </>}
          <div className="toc-tags">{post.tags.map(t => <Link key={t} to={`/topics#${t}`} className="tag">#{t}</Link>)}</div>
        </aside>
        <div ref={body} className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <nav className="prev-next">
        {prev ? <Link to={`/blog/${prev.slug}`} className="card pn"><small><ArrowLeft size={12} /> Previous</small><b>{prev.title}</b></Link> : <span />}
        {next ? <Link to={`/blog/${next.slug}`} className="card pn right"><small>Next <ArrowRight size={12} /></small><b>{next.title}</b></Link> : <span />}
      </nav>
      {related.length > 0 && (
        <section className="related">
          <span className="eyebrow">Keep reading</span>
          <div className="related-list">{related.map(p => <Link key={p.id} to={`/blog/${p.slug}`} className="latest-row"><span><b>{p.title}</b><small>{p.category} · {p.minutes} min</small></span><ArrowUpRight size={15} /></Link>)}</div>
        </section>
      )}
    </main>
  );
}
