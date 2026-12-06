import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Command, Github, Linkedin, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useStore } from '../lib/store';

export const NAV = [
  { to: '/daily', label: 'Daily' },
  { to: '/blog', label: 'Articles' },
  { to: '/papers', label: 'Papers' },
  { to: '/picks', label: 'Picks' },
  { to: '/projects', label: 'Projects' },
  { to: '/videos', label: 'Videos' },
  { to: '/notes', label: 'Notes' },
];

export function Logo({ title }: { title: string }) {
  return (
    <Link to="/" className="logo" aria-label={`${title} home`}>
      <span className="logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M6 25V7l10 12 10-12v18" /><circle cx="16" cy="19" r="2.4" /></svg></span>
      <span>{title}<span className="accent">.</span></span>
    </Link>
  );
}

export function Header({ dark, toggleTheme, openSearch }: { dark: boolean; toggleTheme: () => void; openSearch: () => void }) {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const mac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <div className="header-inner">
        <Logo title={settings.title} />
        <nav className="nav" aria-label="Main">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => isActive ? 'active' : ''}>
              {({ isActive }) => <>{isActive && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}<span>{n.label}</span></>}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button className="search-btn" onClick={openSearch} aria-label="Search and commands">
            <Search size={14} /><span>Search</span><kbd>{mac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <button className="icon-btn" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={dark ? 'sun' : 'moon'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: .2 }} style={{ display: 'grid' }}>
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            {NAV.map((n, i) => (
              <motion.div key={n.to} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }}>
                <NavLink to={n.to}><span className="mono">0{i + 1}</span>{n.label}</NavLink>
              </motion.div>
            ))}
            <button className="mobile-search" onClick={openSearch}><Command size={14} /> Search everything</button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const { settings } = useStore();
  return (
    <footer className="footer">
      <div className="footer-glow" aria-hidden="true" />
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo title={settings.title} />
          <p>{settings.footer}</p>
        </div>
        <div className="footer-cols">
          <div><span className="eyebrow">Read</span>{NAV.slice(0, 4).map(n => <Link key={n.to} to={n.to}>{n.label}</Link>)}</div>
          <div><span className="eyebrow">Build</span>{NAV.slice(4).map(n => <Link key={n.to} to={n.to}>{n.label}</Link>)}<Link to="/topics">Topics</Link></div>
          <div><span className="eyebrow">Elsewhere</span>
            <a href="https://github.com/Wls-barr17" target="_blank" rel="noreferrer"><Github size={13} /> GitHub</a>
            <a href="https://www.linkedin.com/in/wilson-bbarrera" target="_blank" rel="noreferrer"><Linkedin size={13} /> LinkedIn</a>
          </div>
        </div>
      </div>
      <div className="footer-base"><span>© {new Date().getFullYear()} Wilson Barrera</span><span className="mono">Built with React · Three.js · Firebase</span></div>
    </footer>
  );
}
