import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Link2 } from 'lucide-react';
import { usePublished, useStore } from '../lib/store';
import { formatDate, matches, withHeadingIds } from '../lib/utils';
import { Empty, Reveal, SectionFront, Tabs } from '../components/ui';
import { useT } from '../lib/i18n';

export function Articles() {
  const { posts } = usePublished();
  const t = useT();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const cats = ['All', ...Array.from(new Set(posts.map(p => p.category).filter(Boolean) as string[]))];
  const list = posts.filter(p => (cat === 'All' || p.category === cat) && matches(q, p.title, p.excerpt, p.content, p.tags, p.category ?? ''));
  const [top, ...rest] = list;

  return (
    <main className="wrap page">
      <SectionFront kicker="Long reads" title="Articles">
        <p>{t('Essays, build logs and tutorials.')}</p>
      </SectionFront>

      {posts.length > 0 && (
        <div className="toolbar">
          <Tabs options={cats} value={cat} onChange={setCat} />
          <input className="search-input" placeholder={t('Search articles')} value={q} onChange={e => setQ(e.target.value)} aria-label={t('Search articles')} />
        </div>
      )}

      {top && (
        <Reveal as="article" className="archive-top">
          <Link to={`/blog/${top.slug}`} className={top.cover ? 'with-img' : ''}>
            <div>
              <span className="kicker">{top.category}</span>
              <h2 className="headline xl">{top.title}</h2>
              {top.excerpt && <p className="deck">{top.excerpt}</p>}
              <span className="byline">{t('By Wilson Barrera')} · {formatDate(top.date)} · {t('{n} min read', { n: top.minutes })}</span>
            </div>
            {top.cover && <figure><img src={top.cover} alt="" /></figure>}
          </Link>
        </Reveal>
      )}

      <div className="archive-list">
        {rest.map((p, i) => (
          <Reveal key={p.id} as="article" delay={(i % 4) * .04} className="archive-row">
            <Link to={`/blog/${p.slug}`}>
              <time>{formatDate(p.date)}</time>
              <div>
                <span className="kicker">{p.category}</span>
                <h3 className="headline">{p.title}</h3>
                {p.excerpt && <p className="summary">{p.excerpt}</p>}
                <span className="byline">{t('{n} min read', { n: p.minutes })}</span>
              </div>
              {p.cover && <figure><img src={p.cover} alt="" loading="lazy" /></figure>}
            </Link>
          </Reveal>
        ))}
      </div>
      {posts.length === 0 && <Empty title="No articles published yet." />}
      {posts.length > 0 && list.length === 0 && <Empty title="No articles match." />}
    </main>
  );
}

export function Article() {
  const { slug } = useParams();
  const { posts } = usePublished();
  const { notify, status } = useStore();
  const t = useT();
  const post = posts.find(p => p.slug === slug || p.id === slug);
  const body = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('');
  const { html, toc } = useMemo(() => withHeadingIds(post?.content || ''), [post?.content]);

  useEffect(() => { if (post) document.title = `${post.title} — The Daily Barr`; return () => { document.title = 'The Daily Barr — Wilson Barrera'; }; }, [post]);

  useEffect(() => {
    const root = body.current; if (!root) return;
    root.querySelectorAll('pre').forEach(pre => {
      if (pre.querySelector('.copy-btn')) return;
      const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = t('Copy'); b.type = 'button';
      b.onclick = () => { navigator.clipboard?.writeText([...pre.childNodes].filter(n => n !== b).map(n => n.textContent).join('').trim()); b.textContent = t('Copied'); setTimeout(() => (b.textContent = t('Copy')), 1400); };
      pre.appendChild(b);
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-20% 0px -70% 0px' });
    root.querySelectorAll('h2[id], h3[id]').forEach(h => io.observe(h));
    return () => io.disconnect();
  }, [html, t]);

  if (!post) return <main className="wrap page"><Empty title={status === 'loading' ? 'Loading…' : 'Article not found.'}><Link to="/blog" className="more">{t('Back to articles')} ›</Link></Empty></main>;

  const related = posts.filter(p => p.id !== post.id && (p.category === post.category || p.tags.some(t => post.tags.includes(t)))).slice(0, 3);
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); notify(t('Link copied')); } catch { notify(t('Copy the URL from the address bar')); } };

  return (
    <main className="article-page">
      <header className="wrap-narrow article-header">
        <Link to="/blog" className="more back"><ArrowLeft size={13} /> {t('Articles')}</Link>
        <motion.span className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{post.category}</motion.span>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.2, .7, .2, 1] }}>{post.title}</motion.h1>
        {post.excerpt && <motion.p className="deck" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .15 }}>{post.excerpt}</motion.p>}
        <div className="article-byline">
          <span><b>{t('By Wilson Barrera')}</b><time>{formatDate(post.date, 'long')} · {t('{n} min read', { n: post.minutes })}</time></span>
          <button className="icon-btn" onClick={share} aria-label={t('Copy link')} title={t('Copy link')}><Link2 size={15} /></button>
        </div>
      </header>
      {post.cover && (
        <motion.figure className="article-figure" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2, duration: .8 }}>
          <img src={post.cover} alt="" />
        </motion.figure>
      )}
      <div className="article-body">
        {toc.length > 1 && (
          <aside className="toc">
            <span className="kicker">{t('In this article')}</span>
            {toc.map(t => <a key={t.id} href={`#${t.id}`} className={`${t.level === 3 ? 'sub' : ''} ${active === t.id ? 'on' : ''}`}
              onClick={e => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.text}</a>)}
          </aside>
        )}
        <div ref={body} className="prose dropcap" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      {post.tags.length > 0 && <div className="wrap-narrow article-tags">{post.tags.map(t => <Link key={t} to={`/topics#${t}`} className="tag">#{t}</Link>)}</div>}
      {related.length > 0 && (
        <section className="wrap related">
          <div className="block-head"><h2>{t('More to read')}</h2></div>
          <div className="cols-3 ruled">
            {related.map(p => <Link key={p.id} to={`/blog/${p.slug}`} className="story-sm"><span className="kicker">{p.category}</span><h3 className="headline">{p.title}</h3><span className="byline">{t('{n} min read', { n: p.minutes })}</span></Link>)}
          </div>
        </section>
      )}
    </main>
  );
}
