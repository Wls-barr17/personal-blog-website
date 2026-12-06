import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import CommandPalette from './components/CommandPalette';
import { Footer, Masthead } from './components/Layout';
import { VideoModal } from './components/ui';
import { useStore } from './lib/store';
import { readLocal, saveLocal } from './lib/utils';
import { useT } from './lib/i18n';
import Home from './pages/Home';
import Daily from './pages/Daily';
import { Article, Articles } from './pages/Articles';
import { CustomSection, NotFound, Notes, Papers, Picks, Projects, Topics, Videos } from './pages/Collections';

const Admin = lazy(() => import('./admin/Admin'));
const AdminGate = lazy(() => import('./admin/Admin').then(m => ({ default: m.AdminGate })));

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35, ease: [.2, .7, .2, 1] }}>
      {children}
    </motion.div>
  );
}

export default function App() {
  const loc = useLocation();
  const nav = useNavigate();
  const { toast, errors, status } = useStore();
  const t = useT();
  const [dark, setDark] = useState<boolean>(() => readLocal('theme', false));
  const [palette, setPalette] = useState(false);
  const [video, setVideo] = useState<any>(null);
  const isAdmin = loc.pathname.startsWith('/admin');

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; saveLocal('theme', dark); }, [dark]);
  useEffect(() => { if (!loc.hash) window.scrollTo({ top: 0 }); }, [loc.pathname, loc.hash]);
  // Keep the private panel out of search engines.
  useEffect(() => {
    if (!isAdmin) return;
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow';
    document.head.appendChild(m); return () => m.remove();
  }, [isAdmin]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(p => !p); }
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if (e.key === '/' && !typing) { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  // Hide any public image whose link is broken, instead of showing a broken icon.
  useEffect(() => {
    const onErr = (e: Event) => {
      const img = e.target as HTMLElement;
      if (img?.tagName !== 'IMG' || img.closest('.admin')) return;
      const box = img.closest('figure') ?? img;
      (box as HTMLElement).style.display = 'none';
    };
    window.addEventListener('error', onErr, true);
    return () => window.removeEventListener('error', onErr, true);
  }, []);

  const toggleTheme = useCallback(() => setDark(d => !d), []);
  const go = useCallback((to: string) => nav(to), [nav]);
  const errorList = Object.entries(errors);

  return (
    <div className="shell">
      <a href="#main" className="skip">{t('Skip to content')}</a>
      {!isAdmin && <Masthead dark={dark} toggleTheme={toggleTheme} openSearch={() => setPalette(true)} />}
      {status === 'loading' && <div className="loading-bar" role="status" aria-label="Loading content" />}
      {errorList.length > 0 && isAdmin && (
        <div className="banner" role="alert">Firestore could not load: {errorList.map(([n, m]) => <span key={n}><b>{n}</b> — {m}</span>)} <small>Deploy the latest <code>firestore.rules</code> so new collections (daily, papers, recommendations) are readable.</small></div>
      )}
      <div id="main">
        <AnimatePresence mode="wait">
          <Routes location={loc} key={loc.pathname}>
            <Route path="/" element={<Page><Home playVideo={setVideo} /></Page>} />
            <Route path="/daily" element={<Page><Daily /></Page>} />
            <Route path="/blog" element={<Page><Articles /></Page>} />
            <Route path="/blog/:slug" element={<Page><Article /></Page>} />
            <Route path="/papers" element={<Page><Papers /></Page>} />
            <Route path="/picks" element={<Page><Picks /></Page>} />
            <Route path="/projects" element={<Page><Projects /></Page>} />
            <Route path="/videos" element={<Page><Videos playVideo={setVideo} /></Page>} />
            <Route path="/notes" element={<Page><Notes /></Page>} />
            <Route path="/topics" element={<Page><Topics /></Page>} />
            <Route path="/c/:slug" element={<Page><CustomSection /></Page>} />
            <Route path="/admin/*" element={<Suspense fallback={<div className="page" />}><AdminGate><Admin /></AdminGate></Suspense>} />
            <Route path="*" element={<Page><NotFound /></Page>} />
          </Routes>
        </AnimatePresence>
      </div>
      {!isAdmin && <Footer />}
      <AnimatePresence>{palette && <CommandPalette close={() => setPalette(false)} go={go} playVideo={setVideo} />}</AnimatePresence>
      <AnimatePresence>{video && <VideoModal video={video} close={() => setVideo(null)} />}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 10, x: '-50%' }}><Check size={15} />{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
