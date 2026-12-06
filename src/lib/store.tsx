import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, firebaseEnabled } from '../firebase';
import { deleteContent, saveContent, saveProjectWithPinLimit, saveSiteSettings, watchContent, watchSiteSettings } from '../firebase-services';
import { demo } from '../data/demo';
import type { AnyItem, CollectionName, Collections, SiteSettings } from './types';
import { readLocal, saveLocal, toDay } from './utils';

const NAMES: CollectionName[] = ['posts', 'daily', 'papers', 'recommendations', 'projects', 'videos', 'notes', 'sections'];
const LOCAL_KEY = 'notebook:v3';
const DEFAULT_SETTINGS: SiteSettings = {
  title: 'The Daily Barr',
  description: 'I am Wilson Barrera, a software engineer. A daily log of what I build, read and learn — projects, papers and recommendations.',
  footer: 'I write to understand. Explaining an idea is how I find out whether I really know it.',
};

type Store = {
  data: Collections;
  settings: SiteSettings;
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  status: 'local' | 'loading' | 'ready' | 'error';
  errors: Record<string, string>;
  toast: string;
  notify: (message: string) => void;
  save: (name: CollectionName, item: AnyItem, isNew: boolean) => Promise<void>;
  remove: (name: CollectionName, id: string) => Promise<void>;
  saveSettings: (s: SiteSettings) => Promise<void>;
  setLocal: (name: CollectionName, items: AnyItem[]) => void;
};

const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider missing'); return s; };

const empty: Collections = { posts: [], daily: [], papers: [], recommendations: [], projects: [], videos: [], notes: [], sections: [] };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Collections>(() => firebaseEnabled ? empty : { ...demo, ...readLocal<Partial<Collections>>(LOCAL_KEY, {}) });
  const [settings, setSettings] = useState<SiteSettings>(() => firebaseEnabled ? DEFAULT_SETTINGS : readLocal('notebook:settings', DEFAULT_SETTINGS));
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(!firebaseEnabled);
  const [authReady, setAuthReady] = useState(!firebaseEnabled);
  const [status, setStatus] = useState<Store['status']>(firebaseEnabled ? 'loading' : 'local');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const dataRef = useRef(data); dataRef.current = data;

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (!firebaseEnabled) saveLocal(LOCAL_KEY, data); }, [data]);

  useEffect(() => {
    if (!firebaseEnabled || !auth) return;
    return onAuthStateChanged(auth, u => {
      setUser(u); setAuthReady(true);
      if (!u) { setIsAdmin(false); return; }
      u.getIdTokenResult(true).then(t => setIsAdmin(t.claims.admin === true)).catch(() => setIsAdmin(false));
    });
  }, []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    return watchSiteSettings(s => setSettings({
      // The site name is fixed in code so an old value stored in Firestore can't replace it.
      title: DEFAULT_SETTINGS.title,
      description: s.description && s.description !== 'Un espacio independiente para compartir ideas.' ? s.description : DEFAULT_SETTINGS.description,
      // Fixed in code, like the site name.
      footer: DEFAULT_SETTINGS.footer,
    }), () => { /* settings are optional; defaults stay */ });
  }, []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    setStatus('loading');
    const stops = NAMES.map(name => watchContent<any>(name, isAdmin, items => {
      setData(d => ({ ...d, [name]: items }));
      setStatus('ready');
      setErrors(e => { if (!(name in e)) return e; const n = { ...e }; delete n[name]; return n; });
    }, error => {
      // Collections added in v2 may not have rules deployed yet: keep the site working without them.
      setErrors(e => ({ ...e, [name]: error.message }));
      setStatus(s => s === 'loading' ? 'error' : s);
    }));
    return () => stops.forEach(stop => stop());
  }, [isAdmin]);

  const setLocal = useCallback((name: CollectionName, items: AnyItem[]) => setData(d => ({ ...d, [name]: items })), []);

  const save = useCallback(async (name: CollectionName, item: AnyItem, isNew: boolean) => {
    if (firebaseEnabled) {
      if (name === 'projects') await saveProjectWithPinLimit(isNew ? undefined : item.id, item as any);
      else await saveContent(name, isNew ? undefined : item.id, item as any);
      return; // the live listener updates state
    }
    if (name === 'projects' && (item as any).pinned) {
      const pinnedOthers = dataRef.current.projects.filter(p => p.pinned && p.id !== item.id);
      if (pinnedOthers.length >= 3) throw new Error('You already have three pinned projects. Unpin one before adding another.');
    }
    setData(d => {
      const list = d[name] as AnyItem[];
      return { ...d, [name]: isNew ? [item, ...list] : list.map(x => x.id === item.id ? item : x) };
    });
  }, []);

  const remove = useCallback(async (name: CollectionName, id: string) => {
    if (firebaseEnabled) { await deleteContent(name, id); return; }
    setData(d => ({ ...d, [name]: (d[name] as AnyItem[]).filter(x => x.id !== id) }));
  }, []);

  const saveSettingsFn = useCallback(async (s: SiteSettings) => {
    if (firebaseEnabled) await saveSiteSettings(s); else saveLocal('notebook:settings', s);
    setSettings(s);
  }, []);

  const value = useMemo<Store>(() => ({
    data, settings, user, isAdmin, authReady, status, errors, toast, notify: setToast,
    save, remove, saveSettings: saveSettingsFn, setLocal,
  }), [data, settings, user, isAdmin, authReady, status, errors, toast, save, remove, saveSettingsFn, setLocal]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Published items only (admins also receive drafts from Firestore). */
export function usePublished() {
  const { data } = useStore();
  return useMemo(() => {
    // Published only, newest first.
    const pub = <T extends { status?: string; date?: string }>(xs: T[]) => xs.filter(x => x.status !== 'draft')
      .map((x, i) => ({ x, i, t: toDay(x.date)?.getTime() ?? 0 })).sort((a, b) => b.t - a.t || a.i - b.i).map(o => o.x);
    return {
      posts: pub(data.posts), daily: pub(data.daily), papers: pub(data.papers), recommendations: pub(data.recommendations),
      // Until you publish projects in Firestore, show your portfolio projects.
      projects: pub(firebaseEnabled && data.projects.length === 0 ? demo.projects : data.projects), videos: pub(data.videos), notes: pub(data.notes),
      sections: data.sections.filter(s => s.enabled),
    };
  }, [data]);
}
