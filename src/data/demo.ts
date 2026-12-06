// Starting structure only. No content is shipped with the site:
// everything you see comes from what you publish in the admin.
import type { Collections, Section } from '../lib/types';

export const baseSections: Section[] = [
  { id: 'daily', title: 'Daily', slug: 'daily', description: 'A short log, every day', type: 'daily', enabled: true, order: 1 },
  { id: 'articles', title: 'Articles', slug: 'blog', description: 'Long-form writing and guides', type: 'posts', enabled: true, order: 2 },
  { id: 'papers', title: 'Papers', slug: 'papers', description: 'Research I read and annotate', type: 'papers', enabled: true, order: 3 },
  { id: 'recs', title: 'Picks', slug: 'picks', description: 'Books, tools and courses I recommend', type: 'recommendations', enabled: true, order: 4 },
  { id: 'projects', title: 'Projects', slug: 'projects', description: 'Things I am building', type: 'projects', enabled: true, order: 5 },
  { id: 'videos', title: 'Videos', slug: 'videos', description: 'Ideas in motion', type: 'videos', enabled: true, order: 6 },
  { id: 'notes', title: 'Notes', slug: 'notes', description: 'Quick thoughts', type: 'notes', enabled: true, order: 7 },
];

// Your real projects (from the portfolio). Everything else starts empty.
const projects: Collections['projects'] = [
  { id: 'pr1', title: 'DomiFlow', description: 'Delivery marketplace with customer, merchant, courier and admin roles on a transactional Spring Boot + PostgreSQL core.', technologies: ['Java 17', 'Spring Boot', 'PostgreSQL', 'React'], githubUrl: 'https://github.com/Wls-barr17/domiflow-transaction-system', demoUrl: '', coverImage: '', progress: 'Shipped', pinned: true, pinOrder: 1, tags: [], date: '2026', status: 'published' },
  { id: 'pr2', title: 'AgroGuardian', description: 'Computer-vision pipeline that detects, tracks and counts cattle in drone video with YOLOv8 and DeepSORT.', technologies: ['Python', 'YOLOv8', 'DeepSORT', 'OpenCV'], githubUrl: 'https://github.com/Wls-barr17/agroguardian-cattle-detection-model', demoUrl: '', coverImage: '', progress: 'Shipped', pinned: true, pinOrder: 2, tags: [], date: '2026', status: 'published' },
  { id: 'pr3', title: 'Outfitly.AI', description: 'Telegram personal stylist: classifies your clothes with Gemini and builds outfits from your wardrobe and the weather.', technologies: ['Python', 'FastAPI', 'Gemini', 'Supabase'], githubUrl: 'https://github.com/Wls-barr17/outfitly-ai-telegram', demoUrl: '', coverImage: '', progress: 'In progress', pinned: true, pinOrder: 3, tags: [], date: '2025', status: 'published' },
  { id: 'pr4', title: 'HomeOS', description: 'Mobile app to run a household: maintenance, finances, laundry, budgets, lists and monthly dashboards.', technologies: ['Kotlin', 'Jetpack Compose', 'Room', 'Spring Boot'], githubUrl: 'https://github.com/Wls-barr17/HomeOS', demoUrl: '', coverImage: '', progress: 'In progress', tags: [], date: '2025', status: 'published' },
  { id: 'pr5', title: 'BullyBlock UMB', description: 'Confidential bullying-report platform for a university, with a private student portal and a staff case-management CRM.', technologies: ['Web', 'Sessions + CSRF', 'RBAC'], githubUrl: 'https://github.com/Wls-barr17/bullying-reporting-system', demoUrl: '', coverImage: '', progress: 'Shipped', tags: [], date: '2025', status: 'published' },
  { id: 'pr6', title: 'Gym Scanner', description: 'Mobile app that recognizes gym equipment from the camera, suggests exercises for it and builds your own routines.', technologies: ['Mobile', 'Computer Vision'], githubUrl: 'https://github.com/Wls-barr17/gym-scanner-model', demoUrl: '', coverImage: '', progress: 'Exploring', tags: [], date: '2025', status: 'published' },
  { id: 'pr7', title: 'Chrome Task Extension', description: 'Free, open-source Chrome extension that turns bookmarks into a categorized grid — add links manually or import whole folders.', technologies: ['Chrome Extension', 'JavaScript'], githubUrl: 'https://github.com/Wls-barr17/chrome-task-extension', demoUrl: '', coverImage: '', progress: 'In progress', tags: [], date: '2025', status: 'published' },
];

export const demo: Collections = {
  posts: [], daily: [], papers: [], recommendations: [], projects, videos: [], notes: [],
  sections: baseSections,
};
