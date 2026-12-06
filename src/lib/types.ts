export type Status = 'published' | 'draft';

export type Base = {
  id: string;
  title: string;
  tags: string[];
  category?: string;
  date: string;
  status: Status;
  createdAt?: any;
  updatedAt?: any;
  publishedAt?: any;
};

export type Post = Base & {
  slug: string;
  excerpt: string;
  content: string;
  cover: string;
  minutes: number;
  featured?: boolean;
};

export type DailyKind = 'news' | 'til' | 'link' | 'thought' | 'release';
export type Daily = Base & {
  kind: DailyKind;
  text: string;
  url?: string;
  source?: string;
  image?: string;
};

export type PaperStatus = 'to-read' | 'reading' | 'read';
export type Paper = Base & {
  authors: string;
  venue: string;
  year: string;
  url: string;
  tldr: string;
  takeaway?: string;
  readingStatus: PaperStatus;
  rating: number;
};

export type RecKind = 'book' | 'tool' | 'course' | 'podcast' | 'repo' | 'article';
export type Recommendation = Base & {
  kind: RecKind;
  creator: string;
  url: string;
  why: string;
  rating: number;
};

export type Project = Base & {
  description: string;
  technologies: string[];
  githubUrl: string;
  demoUrl: string;
  coverImage: string;
  progress: string;
  pinned?: boolean;
  pinOrder?: number | null;
  visibility?: Status;
};

export type Video = Base & {
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnail?: string;
  featured?: boolean;
};

export type Note = Base & { text: string };

export type Section = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content?: string;
  type: string;
  enabled: boolean;
  order: number;
};

export type SiteSettings = { title: string; description: string; footer: string };

export type Collections = {
  posts: Post[];
  daily: Daily[];
  papers: Paper[];
  recommendations: Recommendation[];
  projects: Project[];
  videos: Video[];
  notes: Note[];
  sections: Section[];
};

export type CollectionName = keyof Collections;
export type AnyItem = Collections[CollectionName][number];
