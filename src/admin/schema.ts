import type { CollectionName } from '../lib/types';

export type Field = {
  key: string; label: string;
  type: 'text' | 'textarea' | 'rich' | 'select' | 'tags' | 'url' | 'date' | 'checkbox' | 'image' | 'rating';
  options?: { value: string; label: string }[];
  placeholder?: string; half?: boolean; required?: boolean;
};

const status: Field = { key: 'status', label: 'Visibility', type: 'select', half: true, options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }] };
const date: Field = { key: 'date', label: 'Date', type: 'date', half: true };
const tags: Field = { key: 'tags', label: 'Tags', type: 'tags', placeholder: 'postgres, concurrency', half: true };
const category: Field = { key: 'category', label: 'Category', type: 'text', half: true, placeholder: 'Engineering' };
const title: Field = { key: 'title', label: 'Title', type: 'text', required: true };
const rating: Field = { key: 'rating', label: 'Rating', type: 'rating', half: true };

export type ContentTab = Exclude<CollectionName, 'sections'>;

export const SCHEMAS: Record<ContentTab, { label: string; singular: string; fields: Field[]; defaults: Record<string, any> }> = {
  daily: {
    label: 'Daily log', singular: 'entry',
    defaults: { kind: 'til', status: 'published' },
    fields: [
      title,
      { key: 'kind', label: 'Kind', type: 'select', half: true, options: [{ value: 'til', label: 'TIL' }, { value: 'news', label: 'News' }, { value: 'link', label: 'Link' }, { value: 'thought', label: 'Thought' }, { value: 'release', label: 'Shipped' }] },
      date,
      { key: 'text', label: 'Entry', type: 'textarea', placeholder: 'One or two sentences.' },
      { key: 'image', label: 'Photo (optional, shown on the home page)', type: 'image' },
      { key: 'url', label: 'Link (optional)', type: 'url', half: true, placeholder: 'https://…' },
      { key: 'source', label: 'Source label', type: 'text', half: true, placeholder: 'arxiv.org' },
      tags, status,
    ],
  },
  posts: {
    label: 'Articles', singular: 'article',
    defaults: { status: 'draft', category: 'Engineering' },
    fields: [
      title,
      { key: 'slug', label: 'Slug', type: 'text', half: true, placeholder: 'generated-from-title' },
      category,
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', placeholder: 'One or two sentences for cards and search.' },
      { key: 'content', label: 'Content', type: 'rich' },
      { key: 'cover', label: 'Cover image (optional)', type: 'image' },
      tags, date,
      { key: 'featured', label: 'Feature on the homepage', type: 'checkbox' },
      status,
    ],
  },
  papers: {
    label: 'Papers', singular: 'paper',
    defaults: { readingStatus: 'to-read', status: 'published', rating: 0 },
    fields: [
      title,
      { key: 'authors', label: 'Authors', type: 'text', half: true, placeholder: 'Vaswani et al.' },
      { key: 'url', label: 'Link (arXiv, PDF…)', type: 'url', half: true },
      { key: 'venue', label: 'Venue', type: 'text', half: true, placeholder: 'NeurIPS' },
      { key: 'year', label: 'Year', type: 'text', half: true, placeholder: '2024' },
      { key: 'readingStatus', label: 'Reading status', type: 'select', half: true, options: [{ value: 'to-read', label: 'To read' }, { value: 'reading', label: 'Reading' }, { value: 'read', label: 'Read' }] },
      rating,
      { key: 'tldr', label: 'TL;DR', type: 'textarea' },
      { key: 'takeaway', label: 'Takeaway (optional)', type: 'textarea' },
      category, tags, date, status,
    ],
  },
  recommendations: {
    label: 'Picks', singular: 'pick',
    defaults: { kind: 'book', status: 'published', rating: 4 },
    fields: [
      title,
      { key: 'kind', label: 'Kind', type: 'select', half: true, options: ['book', 'tool', 'course', 'podcast', 'repo', 'article'].map(v => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })) },
      { key: 'creator', label: 'Author / maker', type: 'text', half: true },
      { key: 'url', label: 'Link', type: 'url' },
      { key: 'why', label: 'Why I recommend it', type: 'textarea' },
      rating, tags, date, status,
    ],
  },
  projects: {
    label: 'Projects', singular: 'project',
    defaults: { progress: 'In progress', status: 'published' },
    fields: [
      title,
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'technologies', label: 'Technologies', type: 'tags', placeholder: 'React, Firebase' },
      { key: 'githubUrl', label: 'GitHub URL', type: 'url', half: true },
      { key: 'demoUrl', label: 'Demo URL', type: 'url', half: true },
      { key: 'coverImage', label: 'Cover image (optional)', type: 'image' },
      { key: 'progress', label: 'Stage', type: 'select', half: true, options: ['Exploring', 'In progress', 'Shipped', 'Archived'].map(v => ({ value: v, label: v })) },
      date,
      { key: 'pinned', label: 'Pin to homepage (max 3)', type: 'checkbox' },
      { key: 'pinOrder', label: 'Pin order', type: 'select', half: true, options: [{ value: '1', label: '1st' }, { value: '2', label: '2nd' }, { value: '3', label: '3rd' }] },
      status,
    ],
  },
  videos: {
    label: 'Videos', singular: 'video',
    defaults: { status: 'published' },
    fields: [
      title,
      { key: 'youtubeUrl', label: 'YouTube URL', type: 'url', placeholder: 'https://www.youtube.com/watch?v=…' },
      { key: 'description', label: 'Description', type: 'textarea' },
      category, tags, date,
      { key: 'featured', label: 'Feature on the homepage', type: 'checkbox' },
      status,
    ],
  },
  notes: {
    label: 'Notes', singular: 'note',
    defaults: { status: 'published' },
    fields: [title, { key: 'text', label: 'Note', type: 'textarea' }, tags, date, status],
  },
};
