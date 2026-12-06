import {
  collection, deleteDoc, doc, getDoc, onSnapshot, or, query, runTransaction,
  serverTimestamp, setDoc, where, type DocumentData,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from './firebase';
import type { CollectionName } from './lib/types';

export type ContentItem = { id: string; [key: string]: any };
const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

const toList = (value: any): string[] =>
  Array.isArray(value) ? value : typeof value === 'string' ? value.split(',').map(v => v.trim()).filter(Boolean) : [];
const isVisibility = (v: any) => v === 'published' || v === 'draft';

export function watchSiteSettings(next: (value: Record<string, any>) => void, fail: (error: Error) => void) {
  return onSnapshot(doc(requireDb(), 'settings', 'site'), snapshot => next(snapshot.exists() ? snapshot.data() : {}), fail);
}

export async function saveSiteSettings(data: Record<string, any>) {
  const store = requireDb(); const target = doc(store, 'settings', 'site'); const existing = await getDoc(target);
  await setDoc(target, { ...data, ...(existing.exists() ? {} : { createdAt: serverTimestamp() }), updatedAt: serverTimestamp() }, { merge: true });
}

/** Normalizes documents written by older versions of the CMS (or by hand) into the current shape. */
function normalize(name: CollectionName, id: string, data: DocumentData): ContentItem {
  const status = isVisibility(data.status) ? data.status : isVisibility(data.visibility) ? data.visibility : 'published';
  const common = {
    ...data, id, status,
    title: data.title || data.name || data.heading || data.label || 'Untitled',
    category: data.category || data.topic || '',
    tags: toList(data.tags),
    date: data.date || dateFromStamp(data.publishedAt || data.createdAt),
  };
  switch (name) {
    case 'posts':
      return { ...common, excerpt: data.excerpt || data.description || data.summary || '', content: data.content || data.body || data.html || '', cover: data.cover || data.coverImage || '', minutes: Number(data.minutes) || 1, slug: data.slug || id };
    case 'videos': {
      const youtubeId = data.youtubeId || data.youtubeUrl?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1] || '';
      return { ...common, description: data.description || data.excerpt || '', youtubeId, thumbnail: data.thumbnail || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : '') };
    }
    case 'projects':
      return {
        ...common,
        // Older documents stored the progress label ("In progress") in `status` and visibility in `visibility`.
        progress: data.progress || (!isVisibility(data.status) && data.status) || 'In progress',
        technologies: toList(data.technologies?.length ? data.technologies : data.techStack),
        description: data.description || data.excerpt || '', coverImage: data.coverImage || data.cover || data.thumbnail || '',
        githubUrl: data.githubUrl || '', demoUrl: data.demoUrl || '',
      };
    case 'notes': return { ...common, text: data.text || data.content || '' };
    case 'daily': return { ...common, kind: data.kind || 'thought', text: data.text || data.content || '' };
    case 'papers': return { ...common, readingStatus: data.readingStatus || 'to-read', rating: Number(data.rating) || 0, authors: data.authors || '', venue: data.venue || '', year: String(data.year || ''), url: data.url || '', tldr: data.tldr || data.summary || '' };
    case 'recommendations': return { ...common, kind: data.kind || 'book', rating: Number(data.rating) || 0, creator: data.creator || data.author || '', url: data.url || '', why: data.why || data.description || '' };
    default: return { ...data, id };
  }
}

function dateFromStamp(value: any): string {
  const ms = dateValue(value);
  return ms ? new Date(ms).toISOString().slice(0, 10) : '';
}

const LEGACY: CollectionName[] = ['posts', 'videos', 'projects', 'notes'];

export function watchContent<T extends ContentItem>(name: CollectionName, admin: boolean, next: (items: T[]) => void, fail: (error: Error) => void) {
  const store = requireDb();
  const constraints = admin ? [] : name === 'sections'
    ? [where('enabled', '==', true)]
    : LEGACY.includes(name)
      ? [or(where('status', '==', 'published'), where('visibility', '==', 'published'))]
      // Newer collections only use `status`, and their rules only allow that field (queries must match the rules).
      : [where('status', '==', 'published')];
  return onSnapshot(query(collection(store, name), ...(constraints as any[])), snapshot => {
    const items = snapshot.docs.map(item => normalize(name, item.id, item.data()) as T);
    items.sort((a, b) => name === 'sections'
      ? Number(a.order || 0) - Number(b.order || 0)
      : (dateValue(b.date) || dateValue(b.publishedAt || b.updatedAt)) - (dateValue(a.date) || dateValue(a.publishedAt || a.updatedAt)));
    next(items);
  }, fail);
}

export function dateValue(value: any): number {
  return value?.toMillis?.() ?? (typeof value === 'number' ? value : Date.parse(value || '') || 0);
}

export async function saveContent(name: CollectionName, id: string | undefined, data: DocumentData) {
  const store = requireDb(); const targetId = id || doc(collection(store, name)).id;
  const existing = id ? await getDoc(doc(store, name, id)) : null;
  const { id: _id, ...fields } = data;
  await setDoc(doc(store, name, targetId), {
    ...fields,
    ...(id && existing?.exists() ? {} : { createdAt: serverTimestamp() }),
    updatedAt: serverTimestamp(),
    ...(data.status === 'published' && !existing?.data()?.publishedAt ? { publishedAt: serverTimestamp() } : {}),
  }, { merge: true });
  return targetId;
}

export async function deleteContent(name: CollectionName, id: string) {
  const store = requireDb();
  if (name !== 'projects') return deleteDoc(doc(store, name, id));
  const projectRef = doc(store, 'projects', id); const pinRegistry = doc(store, 'settings', 'projectPins');
  await runTransaction(store, async tx => {
    const [project, registry] = await Promise.all([tx.get(projectRef), tx.get(pinRegistry)]);
    const ordered: string[] = (registry.data()?.pinnedIds || []).filter((projectId: string) => projectId !== id);
    const refs = ordered.map(projectId => doc(store, 'projects', projectId));
    const snapshots = await Promise.all(refs.map(projectDoc => tx.get(projectDoc)));
    tx.delete(projectRef);
    tx.set(pinRegistry, { pinnedIds: ordered.filter((_, i) => snapshots[i].exists()), updatedAt: serverTimestamp() }, { merge: true });
    snapshots.forEach((snapshot, i) => { if (snapshot.exists()) tx.update(refs[i], { pinOrder: i + 1, updatedAt: serverTimestamp() }); });
    return project.exists();
  });
}

export async function saveProjectWithPinLimit(id: string | undefined, data: DocumentData) {
  const store = requireDb(); const newRef = id ? doc(store, 'projects', id) : doc(collection(store, 'projects')); const pinRegistry = doc(store, 'settings', 'projectPins');
  return runTransaction(store, async tx => {
    const [existing, registry] = await Promise.all([tx.get(newRef), tx.get(pinRegistry)]);
    const pinnedIds: string[] = registry.data()?.pinnedIds || [];
    const isPinned = data.pinned === true;
    const otherIds = pinnedIds.filter(projectId => projectId !== newRef.id);
    const otherRefs = otherIds.map(projectId => doc(store, 'projects', projectId));
    const otherDocs = await Promise.all(otherRefs.map(projectRef => tx.get(projectRef)));
    const orderedOthers = otherDocs
      .map((snapshot, index) => ({ id: otherIds[index], exists: snapshot.exists(), order: Number(snapshot.data()?.pinOrder) || index + 1 }))
      .filter(item => item.exists).sort((a, b) => a.order - b.order);
    if (isPinned && orderedOthers.length >= 3) throw new Error('You already have three pinned projects. Unpin one before adding another.');
    const nextIds = orderedOthers.map(item => item.id);
    if (isPinned) nextIds.splice(Math.max(0, Math.min(nextIds.length, (Number(data.pinOrder) || nextIds.length + 1) - 1)), 0, newRef.id);
    const pinOrder = isPinned ? nextIds.indexOf(newRef.id) + 1 : null;
    const { id: _id, ...fields } = data;
    tx.set(pinRegistry, { pinnedIds: nextIds, updatedAt: serverTimestamp() }, { merge: true });
    tx.set(newRef, {
      ...fields, visibility: data.status, pinOrder,
      ...(data.status === 'published' && !existing.data()?.publishedAt ? { publishedAt: serverTimestamp() } : {}),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() }), updatedAt: serverTimestamp(),
    }, { merge: true });
    for (const [index, pinnedId] of nextIds.entries()) {
      if (pinnedId !== newRef.id) tx.update(doc(store, 'projects', pinnedId), { pinOrder: index + 1, updatedAt: serverTimestamp() });
    }
    return newRef.id;
  });
}

export async function uploadMedia(file: File) {
  if (!storage) throw new Error('Firebase Storage is not configured.');
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) throw new Error('Choose a PNG, JPEG, WebP, or GIF image.');
  if (file.size > 10 * 1024 * 1024) throw new Error('The image must be smaller than 10 MB.');
  const clean = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const path = `media/${Date.now()}-${clean}`;
  const uploaded = await uploadBytes(ref(storage, path), file, { contentType: file.type });
  const url = await getDownloadURL(uploaded.ref);
  await setDoc(doc(requireDb(), 'media', path.split('/').join('_')), { path, url, name: file.name, contentType: file.type, size: file.size, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return { path, url, name: file.name, contentType: file.type, size: file.size };
}
