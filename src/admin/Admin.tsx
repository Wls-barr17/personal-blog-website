import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ArrowDown, ArrowLeft, ArrowUp, Bold, BookMarked, Check, Code2, Eye, FileCode, FileText, Hash, Heading2, Heading3, Italic, LayoutDashboard, Lightbulb, Link2, List, LogOut, PanelsTopLeft, Pencil, Play, Plus, Quote, Search, Settings, Star, Trash2, Upload, X, Zap } from 'lucide-react';
import { auth, firebaseEnabled } from '../firebase';
import { useStore } from '../lib/store';
import type { AnyItem as StoreItem, Section } from '../lib/types';
type AnyItem = Exclude<StoreItem, Section>;
import { formatDate, matches, readingMinutes, slugify, todayISO } from '../lib/utils';
import { SCHEMAS, type ContentTab, type Field } from './schema';
import { DAILY_META } from '../pages/Daily';
import { demo } from '../data/demo';

type Tab = 'overview' | ContentTab | 'sections' | 'settings';
const ICONS: Record<Tab, ReactNode> = {
  overview: <LayoutDashboard size={16} />, daily: <Zap size={16} />, posts: <FileText size={16} />, papers: <BookMarked size={16} />,
  recommendations: <Lightbulb size={16} />, projects: <Code2 size={16} />, videos: <Play size={16} />, notes: <Hash size={16} />,
  sections: <PanelsTopLeft size={16} />, settings: <Settings size={16} />,
};

/* ---------- Auth gate ---------- */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user, isAdmin, authReady } = useStore();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  if (!firebaseEnabled) return <>{children}</>;
  const login = async (e: FormEvent) => {
    e.preventDefault(); if (!auth) return; setError(''); setLoading(true);
    try { await signInWithEmailAndPassword(auth, email, password); } catch { setError('Email or password is incorrect.'); } finally { setLoading(false); }
  };
  if (!authReady) return <main className="gate"><div className="card gate-card"><span className="eyebrow">Checking your session…</span></div></main>;
  if (!user) return (
    <main className="gate">
      <motion.form className="card gate-card" onSubmit={login} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">The Daily Barr · admin</span>
        <h1>Sign in</h1>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        {error && <div className="form-error">{error}</div>}
        <button className="btn primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="link-arrow"><ArrowLeft size={13} /> Back to the site</Link>
      </motion.form>
    </main>
  );
  if (!isAdmin) return (
    <main className="gate"><div className="card gate-card">
      <span className="eyebrow">Session verified</span><h1>Admin access required</h1>
      <p><b>{user.email}</b> is signed in but doesn’t have the <code>admin: true</code> custom claim. Add it, then sign in again.</p>
      <button className="btn ghost" onClick={() => auth && signOut(auth)}>Sign out</button>
    </div></main>
  );
  return <>{children}</>;
}

/* ---------- Rich text editor ---------- */
function RichEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || ''; }, [value, source]);
  const run = (cmd: string, arg?: string) => { ref.current?.focus(); document.execCommand(cmd, false, arg); onChange(ref.current?.innerHTML || ''); };
  const B = (icon: ReactNode, label: string, fn: () => void) => <button type="button" title={label} aria-label={label} onMouseDown={e => e.preventDefault()} onClick={fn}>{icon}</button>;
  return (
    <div className="rich">
      <div className="rich-tools">
        {B(<Heading2 size={15} />, 'Heading', () => run('formatBlock', '<h2>'))}
        {B(<Heading3 size={15} />, 'Subheading', () => run('formatBlock', '<h3>'))}
        {B(<Bold size={15} />, 'Bold', () => run('bold'))}
        {B(<Italic size={15} />, 'Italic', () => run('italic'))}
        {B(<List size={15} />, 'List', () => run('insertUnorderedList'))}
        {B(<Quote size={15} />, 'Quote', () => run('formatBlock', '<blockquote>'))}
        {B(<Code2 size={15} />, 'Code block', () => run('formatBlock', '<pre>'))}
        {B(<Link2 size={15} />, 'Link', () => { const u = prompt('Link URL'); if (u) run('createLink', u); })}
        {B(<FileText size={15} />, 'Paragraph', () => run('formatBlock', '<p>'))}
        <span className="grow" />
        {B(<FileCode size={15} />, source ? 'Visual editor' : 'Edit HTML', () => setSource(!source))}
      </div>
      {source
        ? <textarea className="rich-source mono" value={value} onChange={e => onChange(e.target.value)} />
        : <div ref={ref} className="rich-area prose" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Article content" onInput={e => onChange(e.currentTarget.innerHTML)} />}
    </div>
  );
}

/* ---------- Form field ---------- */
function FieldInput({ f, value, set, notify }: { f: Field; value: any; set: (v: any) => void; notify: (m: string) => void }) {
  const v = value ?? '';
  switch (f.type) {
    case 'textarea': return <textarea value={v} onChange={e => set(e.target.value)} placeholder={f.placeholder} rows={3} />;
    case 'rich': return <RichEditor value={v} onChange={set} />;
    case 'select': return <select value={String(v)} onChange={e => set(e.target.value)}>{f.options!.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    case 'checkbox': return <input type="checkbox" checked={!!value} onChange={e => set(e.target.checked)} />;
    case 'date': return <input type="date" value={/^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : ''} onChange={e => set(e.target.value)} />;
    case 'tags': return <input value={Array.isArray(v) ? v.join(', ') : v} onChange={e => set(e.target.value)} placeholder={f.placeholder} />;
    case 'rating': return (
      <div className="rating-input">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} onClick={() => set(n === Number(v) ? 0 : n)} aria-label={`${n} stars`}><Star size={18} fill={n <= Number(v) ? 'currentColor' : 'none'} /></button>)}</div>
    );
    case 'image': return <ImageField value={v} onChange={set} />;
    default: return <input type={f.type === 'url' ? 'url' : 'text'} value={v} onChange={e => set(e.target.value)} placeholder={f.placeholder} required={f.required} />;
  }
}

/** Converts form values into the stored shape for each collection. */
function finalize(tab: ContentTab, draft: Record<string, any>, isNew: boolean): AnyItem {
  const list = (x: any) => Array.isArray(x) ? x : String(x || '').split(',').map(s => s.trim()).filter(Boolean);
  const out: Record<string, any> = { ...draft, id: draft.id || `${tab}-${Date.now().toString(36)}`, title: String(draft.title || '').trim() || 'Untitled', tags: list(draft.tags), date: draft.date || todayISO(), status: draft.status || 'published' };
  if (tab === 'posts') { out.slug = slugify(draft.slug || out.title); out.minutes = readingMinutes(draft.content || ''); out.content = draft.content || ''; out.featured = !!draft.featured; out.cover = draft.cover || ''; }
  if (tab === 'projects') { out.technologies = list(draft.technologies); out.pinned = !!draft.pinned; out.pinOrder = out.pinned ? Number(draft.pinOrder) || 1 : null; out.visibility = out.status; }
  if (tab === 'videos') { const id = String(draft.youtubeUrl || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] || draft.youtubeId || ''; out.youtubeId = id; out.thumbnail = id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : ''; out.featured = !!draft.featured; }
  if (tab === 'papers' || tab === 'recommendations') out.rating = Number(draft.rating) || 0;
  if (isNew) delete out.createdAt;
  return out as AnyItem;
}

/* ---------- Editor drawer ---------- */
function Editor({ tab, item, close }: { tab: ContentTab; item: AnyItem | null; close: () => void }) {
  const { save, notify } = useStore();
  const schema = SCHEMAS[tab];
  const [draft, setDraft] = useState<Record<string, any>>(() => item ? { ...item } : { ...schema.defaults, date: todayISO() });
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { await save(tab, finalize(tab, draft, !item), !item); notify(item ? 'Changes saved' : `${schema.singular[0].toUpperCase() + schema.singular.slice(1)} created`); close(); }
    catch (err: any) { notify(err.message || 'Could not save'); } finally { setBusy(false); }
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [close]);
  return (
    <motion.div className="backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form className="drawer" onSubmit={submit} onClick={e => e.stopPropagation()} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}>
        <header><div><span className="eyebrow">{item ? 'Edit' : 'New'} {schema.singular}</span><h2>{draft.title || `Untitled ${schema.singular}`}</h2></div><button type="button" className="icon-btn" onClick={close} aria-label="Close"><X size={18} /></button></header>
        <div className="drawer-body">
          {schema.fields.filter(f => !(f.key === 'pinOrder' && !draft.pinned)).map(f => (
            <label key={f.key} className={`field ${f.half ? 'half' : ''} ${f.type === 'checkbox' ? 'check' : ''}`}>
              <span>{f.label}</span>
              <FieldInput f={f} value={draft[f.key]} set={v => setDraft(d => ({ ...d, [f.key]: v }))} notify={notify} />
            </label>
          ))}
        </div>
        <footer><span className="muted">{firebaseEnabled ? 'Saves to Firestore' : 'Saves in this browser'}</span><div><button type="button" className="btn ghost" onClick={close}>Cancel</button><button className="btn primary" disabled={busy}><Check size={15} /> {busy ? 'Saving…' : 'Save'}</button></div></footer>
      </motion.form>
    </motion.div>
  );
}

/* ---------- Quick daily composer ---------- */
function QuickDaily() {
  const { save, notify } = useStore();
  const [text, setText] = useState(''); const [kind, setKind] = useState('til'); const [url, setUrl] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!text.trim()) return;
    const [first, ...rest] = text.trim().split(/\n/);
    try {
      await save('daily', finalize('daily', { title: first.slice(0, 120), text: rest.join('\n').trim() || (first.length > 120 ? first : ''), kind, url, status: 'published' }, true), true);
      setText(''); setUrl(''); notify('Logged for today ✦');
    } catch (err: any) { notify(err.message || 'Could not save'); }
  };
  return (
    <form className="card quick-daily" onSubmit={submit}>
      <span className="eyebrow"><i className="pulse green" /> Today’s log · {formatDate(todayISO(), 'long')}</span>
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder={'What did you learn, read or ship today?\nFirst line = title, the rest = details.'} rows={3}
        onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e as any); }} />
      <div className="qd-row">
        <div className="qd-kinds">{Object.entries(DAILY_META).map(([k, m]) => <button type="button" key={k} className={kind === k ? 'on' : ''} style={{ '--k': m.color } as React.CSSProperties} onClick={() => setKind(k)}>{m.icon}{m.label}</button>)}</div>
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="Optional link" type="url" />
        <button className="btn primary"><Plus size={15} /> Log it</button>
      </div>
    </form>
  );
}

/* ---------- Main admin ---------- */
export default function Admin() {
  const { data, remove, notify, user, settings, saveSettings, save } = useStore();
  const [tab, setTab] = useState<Tab>('overview');
  const [editing, setEditing] = useState<{ item: AnyItem | null } | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => setQ(''), [tab]);

  const contentTab = tab in SCHEMAS ? tab as ContentTab : null;
  const items = contentTab ? (data[contentTab] as AnyItem[]).filter(i => matches(q, i.title, (i as any).text, (i as any).excerpt, i.tags)) : [];
  const del = async (it: AnyItem) => {
    if (!contentTab || !confirm(`Delete “${it.title}”? This cannot be undone.`)) return;
    try { await remove(contentTab, it.id); notify('Deleted'); } catch (e: any) { notify(e.message || 'Could not delete'); }
  };
  const toggleStatus = async (it: AnyItem) => {
    if (!contentTab) return;
    try { await save(contentTab, { ...it, status: it.status === 'draft' ? 'published' : 'draft' } as AnyItem, false); } catch (e: any) { notify(e.message); }
  };

  const tabs: Tab[] = ['overview', 'daily', 'posts', 'papers', 'recommendations', 'projects', 'videos', 'notes', 'sections', 'settings'];
  const label = (t: Tab) => t === 'overview' ? 'Overview' : t === 'sections' ? 'Sections' : t === 'settings' ? 'Settings' : SCHEMAS[t].label;

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/" className="admin-back"><ArrowLeft size={14} /> View site</Link>
        <span className="eyebrow">Content</span>
        {tabs.map(t => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {ICONS[t]}<span>{label(t)}</span>{t in SCHEMAS && <small>{(data[t as ContentTab] as AnyItem[]).length}</small>}
          </button>
        ))}
        <div className="admin-mode"><i className={`pulse ${firebaseEnabled ? 'green' : ''}`} />{firebaseEnabled ? 'Firestore' : 'Local mode'}</div>
        {user && <button className="admin-logout" onClick={() => auth && signOut(auth)}><LogOut size={14} /> {user.email}</button>}
      </aside>

      <section className="admin-main">
        <header className="admin-head">
          <h1>{label(tab)}</h1>
          {contentTab && <button className="btn primary" onClick={() => setEditing({ item: null })}><Plus size={15} /> New {SCHEMAS[contentTab].singular}</button>}
        </header>

        {tab === 'overview' && (
          <div className="admin-overview">
            <QuickDaily />
            <div className="admin-stats">
              {(Object.keys(SCHEMAS) as ContentTab[]).map(t => (
                <button key={t} className="card stat" onClick={() => setTab(t)}>
                  {ICONS[t]}<b>{(data[t] as AnyItem[]).length}</b><small>{SCHEMAS[t].label}</small>
                  <span className="muted">{(data[t] as AnyItem[]).filter(i => i.status === 'draft').length} drafts</span>
                </button>
              ))}
            </div>
            {!firebaseEnabled && <div className="card hint">You’re in <b>local mode</b>: edits are stored in this browser only. Add Firebase keys to <code>.env.local</code> to publish for real.</div>}
          </div>
        )}

        {contentTab && (
          <div className="card table">
            <div className="table-tools"><label className="search-input with-icon"><Search size={14} /><input placeholder={`Search ${SCHEMAS[contentTab].label.toLowerCase()}…`} value={q} onChange={e => setQ(e.target.value)} /></label><span className="muted">{items.length} items</span></div>
            {items.map(it => (
              <div key={it.id} className="row">
                <span className="row-main"><b>{it.title}</b><small>{formatDate(it.date)} · {it.tags.map(t => '#' + t).join(' ')}</small></span>
                <button className={`status ${it.status}`} onClick={() => toggleStatus(it)} title="Toggle visibility">{it.status === 'draft' ? 'Draft' : 'Live'}</button>
                <button className="icon-btn" onClick={() => setEditing({ item: it })} aria-label="Edit"><Pencil size={15} /></button>
                <button className="icon-btn danger" onClick={() => del(it)} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            ))}
            {items.length === 0 && <div className="muted pad">Nothing here yet.</div>}
            {contentTab === 'projects' && firebaseEnabled && data.projects.length === 0 && (
              <div className="pad"><button className="btn primary" onClick={async () => {
                try { for (const p of demo.projects) await save('projects', { ...p, date: todayISO() }, true); notify(`Imported ${demo.projects.length} projects`); }
                catch (e: any) { notify(e.message || 'Import failed'); }
              }}><Upload size={15} /> Import my {demo.projects.length} portfolio projects</button></div>
            )}
          </div>
        )}

        {tab === 'sections' && <Sections />}

        {tab === 'settings' && <SettingsForm initial={settings} onSave={s => saveSettings(s).then(() => notify('Settings saved')).catch(e => notify(e.message))} />}
      </section>

      <AnimatePresence>{editing && contentTab && <Editor key={editing.item?.id || 'new'} tab={contentTab} item={editing.item} close={() => setEditing(null)} />}</AnimatePresence>
    </div>
  );
}

/** Image link with a live preview and a clear message when the link is not an image. */
function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [state, setState] = useState<'idle' | 'ok' | 'bad'>('idle');
  const v = value.trim();
  const notUrl = v !== '' && !/^https?:\/\//i.test(v);
  const pageLink = /drive\.google\.com|photos\.app\.goo\.gl|photos\.google\.com|pinterest\.|instagram\.com/i.test(v);
  useEffect(() => setState('idle'), [v]);
  return (
    <div className="image-input">
      <input value={value} onChange={e => onChange(e.target.value)} placeholder="https://…/photo.jpg (optional)" />
      {notUrl && <small className="img-warn">This is not a link. Paste an address that starts with https://</small>}
      {!notUrl && pageLink && <small className="img-warn">That is a link to a page, not to the image itself. Open the image, right-click it and choose “Copy image address”.</small>}
      {v && !notUrl && <img src={v} alt="" onLoad={() => setState('ok')} onError={() => setState('bad')} style={state === 'bad' ? { display: 'none' } : undefined} />}
      {state === 'bad' && !pageLink && <small className="img-warn">This link does not load an image. Right-click the image and choose “Copy image address”; it usually ends in .jpg, .png or .webp.</small>}
    </div>
  );
}

function SettingsForm({ initial, onSave }: { initial: { title: string; description: string; footer: string }; onSave: (s: any) => void }) {
  const [s, setS] = useState(initial);
  useEffect(() => setS(initial), [initial]);
  return (
    <form className="card form" onSubmit={e => { e.preventDefault(); onSave(s); }}>
      <label className="field"><span>Hero description</span><textarea rows={3} value={s.description} onChange={e => setS({ ...s, description: e.target.value })} /></label>
      <button className="btn primary"><Check size={15} /> Save settings</button>
    </form>
  );
}

function Sections() {
  const { data, save, remove, notify } = useStore();
  const [t, setT] = useState(''); const [d, setD] = useState(''); const [c, setC] = useState('');
  const sections = [...data.sections].sort((a, b) => a.order - b.order);
  const put = (s: Section) => save('sections', s as any, false).catch(e => notify(e.message));
  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir; if (j < 0 || j >= sections.length) return;
    const a = sections[i], b = sections[j];
    await Promise.all([put({ ...a, order: b.order }), put({ ...b, order: a.order })]);
  };
  const add = async (e: FormEvent) => {
    e.preventDefault(); if (!t.trim()) return;
    const s: Section = { id: `sec-${Date.now().toString(36)}`, title: t, slug: slugify(t), description: d, content: c, type: 'custom', enabled: true, order: sections.length + 1 };
    try { await save('sections', s as any, true); setT(''); setD(''); setC(''); notify('Section created'); } catch (err: any) { notify(err.message); }
  };
  return (
    <div className="admin-split">
      <div className="card table">
        {sections.map((s, i) => (
          <div key={s.id} className="row">
            <span className="row-main"><b>{s.title}</b><small>/{s.slug} · {s.description}</small></span>
            <button className={`status ${s.enabled ? 'published' : 'draft'}`} onClick={() => put({ ...s, enabled: !s.enabled })}>{s.enabled ? 'On' : 'Off'}</button>
            <button className="icon-btn" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={15} /></button>
            <button className="icon-btn" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
            {s.type === 'custom' && <Link className="icon-btn" to={`/c/${s.slug}`} aria-label="View"><Eye size={15} /></Link>}
            {s.type === 'custom' && <button className="icon-btn danger" onClick={() => remove('sections', s.id).catch(e => notify(e.message))} aria-label="Delete"><Trash2 size={15} /></button>}
          </div>
        ))}
      </div>
      <form className="card form" onSubmit={add}>
        <span className="eyebrow">New custom section</span>
        <label className="field"><span>Title</span><input value={t} onChange={e => setT(e.target.value)} placeholder="Books" /></label>
        <label className="field"><span>Description</span><input value={d} onChange={e => setD(e.target.value)} /></label>
        <label className="field"><span>Content</span><textarea rows={5} value={c} onChange={e => setC(e.target.value)} /></label>
        <button className="btn primary"><Plus size={15} /> Create section</button>
      </form>
    </div>
  );
}
