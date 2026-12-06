import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Github, Linkedin, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatDate, todayISO } from '../lib/utils';
import { useLang, useT } from '../lib/i18n';

export const NAV = [
  { to: '/daily', label: 'Daily' },
  { to: '/blog', label: 'Articles' },
  { to: '/papers', label: 'Papers' },
  { to: '/picks', label: 'Picks' },
  { to: '/projects', label: 'Projects' },
  { to: '/videos', label: 'Videos' },
  { to: '/notes', label: 'Notes' },
];

/** Site name with its last word set apart in the accent color: "The Daily *Barr*" */
function Name({ title }: { title: string }) {
  const i = title.trim().lastIndexOf(' ');
  if (i < 0) return <>{title}</>;
  return <>{title.slice(0, i)} <em className="name-mark">{title.slice(i + 1)}</em></>;
}

function SectionLinks() {
  const t = useT();
  return <>{NAV.map(n => <NavLink key={n.to} to={n.to} className={({ isActive }) => isActive ? 'on' : ''}>{t(n.label)}</NavLink>)}</>;
}

export function Masthead({ dark, toggleTheme, openSearch }: { dark: boolean; toggleTheme: () => void; openSearch: () => void }) {
  const { settings } = useStore();
  const t = useT();
  const { lang, setLang } = useLang();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const home = loc.pathname === '/';
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const f = () => setCompact(window.scrollY > (home ? 230 : 140));
    f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f);
  }, [home]);

  const Actions = (
    <div className="mast-actions">
      <button className="lang-btn" onClick={() => setLang(lang === 'es' ? 'en' : 'es')} aria-label={lang === 'es' ? 'Read in English' : 'Leer en español'} title={lang === 'es' ? 'Read in English' : 'Leer en español'}>
        <span className={lang === 'en' ? 'on' : ''}>EN</span><i>/</i><span className={lang === 'es' ? 'on' : ''}>ES</span>
      </button>
      <button className="icon-btn" onClick={toggleTheme} aria-label={t(dark ? 'Day edition' : 'Night edition')} title={t(dark ? 'Day edition' : 'Night edition')}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
      <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label={t('Sections')} aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
    </div>
  );

  return (
    <>
      <header className={`masthead ${home ? 'is-home' : ''}`}>
        <motion.div className="wrap mast-top" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
          {home ? <span aria-hidden="true" /> : <span className="mast-date">{formatDate(todayISO(), 'long')}</span>}
          <Link to="/" className="nameplate"><Name title={settings.title} /></Link>
          {Actions}
        </motion.div>
        <nav className="wrap sections-nav" aria-label="Sections"><SectionLinks /><button className="nav-search" onClick={openSearch} aria-label={t('Search')} title={`${t('Search')} · Ctrl K`}><Search size={14} /> {t('Search')}</button></nav>
      </header>

      <AnimatePresence>
        {compact && (
          <motion.div className="minibar" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: .25 }}>
            <div className="wrap minibar-inner">
              <Link to="/" className="mini-name"><Name title={settings.title} /></Link>
              <nav className="mini-nav" aria-label="Sections"><SectionLinks /><button className="nav-search" onClick={openSearch} aria-label={t('Search')} title={`${t('Search')} · Ctrl K`}><Search size={14} /> {t('Search')}</button></nav>
              {Actions}
            </div>
            <motion.i className="read-progress" style={{ scaleX: progress }} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.nav className="drawer-nav" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <button className="icon-btn drawer-close" onClick={() => setOpen(false)} aria-label={t('Close')}><X size={18} /></button>
            <span className="kicker">{t('Sections')}</span>
            {NAV.map((n, i) => (
              <motion.div key={n.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }}>
                <NavLink to={n.to}>{t(n.label)}</NavLink>
              </motion.div>
            ))}
            <Link to="/topics">{t('Topics')}</Link>
            <button className="drawer-search" onClick={() => { setOpen(false); openSearch(); }}><Search size={18} /> {t('Search')}</button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

export function Footer() {
  const { settings } = useStore();
  const t = useT();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <Link to="/" className="nameplate small"><Name title={settings.title} /></Link>
          <div className="footer-social">
            <a href="https://github.com/Wls-barr17" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={16} /></a>
            <a href="https://www.linkedin.com/in/wilson-bbarrera" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={16} /></a>
          </div>
        </div>
        <div className="footer-base"><span>© {new Date().getFullYear()} Wilson Barrera</span><span>{t(settings.footer)}</span></div>
      </div>
    </footer>
  );
}
