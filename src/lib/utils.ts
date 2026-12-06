export const readLocal = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
export const saveLocal = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* quota */ } };

export function normalizeText(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase()
    .replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
export function matches(query: string, ...values: unknown[]) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const text = normalizeText(values.flat().filter(v => typeof v === 'string').join(' '));
  return terms.every(term => text.includes(term));
}

export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const stripTags = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export const readingMinutes = (html: string) => Math.max(1, Math.ceil(stripTags(html).split(/\s+/).length / 200));
export const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

/** Parses ISO dates, legacy "Nov 12, 2024" strings, "Today"/"Yesterday" and Firestore timestamps into a local day. */
export function toDay(value: any): Date | null {
  if (!value) return null;
  if (typeof value?.toDate === 'function') value = value.toDate();
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  const now = new Date();
  if (v === 'today' || v === 'hoy') return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (v === 'yesterday' || v === 'ayer') return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const iso = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}
export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Locale used for dates; set by the language provider (src/lib/i18n.tsx).
let lang: 'en' | 'es' = 'en';
export const setLocale = (l: 'en' | 'es') => { lang = l; };

export function formatDate(value: any, style: 'short' | 'long' = 'short') {
  const d = toDay(value);
  if (!d) return typeof value === 'string' ? value : '';
  const out = new Intl.DateTimeFormat(lang === 'es' ? 'es-CO' : 'en-US', style === 'long' ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  return out.charAt(0).toUpperCase() + out.slice(1);
}

export function relativeDay(value: any) {
  const d = toDay(value); if (!d) return '';
  const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000);
  const es = lang === 'es';
  if (diff === 0) return es ? 'Hoy' : 'Today';
  if (diff === 1) return es ? 'Ayer' : 'Yesterday';
  if (diff > 1 && diff < 7) return es ? `Hace ${diff} días` : `${diff} days ago`;
  return formatDate(d);
}

/** Consecutive days (ending today or yesterday) that have at least one entry. */
export function streak(dates: any[]) {
  const set = new Set(dates.map(toDay).filter(Boolean).map(d => dayKey(d!)));
  const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
  if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(cursor))) { n++; cursor.setDate(cursor.getDate() - 1); }
  return n;
}

export function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** Adds ids to h2/h3 headings and returns the table of contents. */
export function withHeadingIds(html: string) {
  const toc: { id: string; text: string; level: number }[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_m, level, attrs, inner) => {
    const text = stripTags(inner);
    let id = slugify(text) || 'section'; let i = 2;
    while (used.has(id)) id = `${slugify(text)}-${i++}`;
    used.add(id); toc.push({ id, text, level: Number(level) });
    return `<h${level}${String(attrs).replace(/\sid="[^"]*"/, '')} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, toc };
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const safeHost = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };
