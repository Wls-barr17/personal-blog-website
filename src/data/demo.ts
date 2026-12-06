// Demo content, shown only when Firebase is not configured (local mode).
// Dates are ISO (YYYY-MM-DD) so they sort and feed the activity graph.
import type { Collections, Section } from '../lib/types';

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export const baseSections: Section[] = [
  { id: 'daily', title: 'Daily', slug: 'daily', description: 'A short log, every day', type: 'daily', enabled: true, order: 1 },
  { id: 'articles', title: 'Articles', slug: 'blog', description: 'Long-form writing and guides', type: 'posts', enabled: true, order: 2 },
  { id: 'papers', title: 'Papers', slug: 'papers', description: 'Research I read and annotate', type: 'papers', enabled: true, order: 3 },
  { id: 'recs', title: 'Picks', slug: 'picks', description: 'Books, tools and courses I recommend', type: 'recommendations', enabled: true, order: 4 },
  { id: 'projects', title: 'Projects', slug: 'projects', description: 'Things I am building', type: 'projects', enabled: true, order: 5 },
  { id: 'videos', title: 'Videos', slug: 'videos', description: 'Ideas in motion', type: 'videos', enabled: true, order: 6 },
  { id: 'notes', title: 'Notes', slug: 'notes', description: 'Quick thoughts', type: 'notes', enabled: true, order: 7 },
];

export const demo: Collections = {
  posts: [
    {
      id: 'p-locking', slug: 'oversell-safe-checkout', status: 'published', featured: true, date: daysAgo(2), minutes: 7, cover: '',
      title: 'Two buyers, one item: making checkout oversell-safe',
      excerpt: 'What I learned building DomiFlow: why the database, not the API, should decide who gets the last unit.',
      category: 'Engineering', tags: ['postgres', 'concurrency', 'spring'],
      content: `<p>A delivery marketplace looks like a shopping app, but underneath it is a concurrency problem. Two customers can tap “buy” on the last unit within the same millisecond.</p>
<h2>The naive version</h2>
<p>Read the stock, check it is greater than zero, then decrement it. Between the read and the write, another transaction can do exactly the same thing — and now you sold two items you did not have.</p>
<pre><code>SELECT stock FROM inventory WHERE product_id = $1;
-- another request sneaks in here
UPDATE inventory SET stock = stock - 1 WHERE product_id = $1;</code></pre>
<h2>Let the database serialize it</h2>
<p>Inside one transaction, read the row with <code>SELECT … FOR UPDATE</code>. The second buyer waits for the first to commit, then sees the real number.</p>
<blockquote><p>The API can be wrong. The data still can't be.</p></blockquote>
<h3>Return useful conflicts</h3>
<p>The loser gets a <code>409 Conflict</code> listing exactly which items ran out and how many are left, so the UI can fix the cart instead of showing a generic error.</p>
<h2>Stock as a ledger</h2>
<p>Every sale and restock writes a row to <code>stock_movements</code>. The count becomes auditable, and idempotent cancellations can never restock twice.</p>`,
    },
    {
      id: 'p-cattle', slug: 'counting-cattle-from-a-drone', status: 'published', date: daysAgo(9), minutes: 6, cover: '',
      title: 'Counting cattle from a drone: count when still, not when seen',
      excerpt: 'Detection is easy to demo and hard to trust. Notes on pairing YOLOv8 with DeepSORT for honest counts.',
      category: 'Computer Vision', tags: ['yolo', 'tracking', 'python'],
      content: `<p>A detector tells you what is in a frame. A count needs to know what is in the <em>video</em>.</p>
<h2>Why per-frame counts lie</h2>
<p>The same cow appears in hundreds of frames. Summing detections counts frames, not animals.</p>
<h2>Tracking gives identity</h2>
<p>DeepSORT assigns each detection a track ID using motion and appearance. Count unique IDs that stay stable for a few seconds and the number stops jumping around.</p>
<pre><code>if track.age > MIN_AGE and track.speed < STILL_PX:
    counted.add(track.id)</code></pre>
<h2>Fine-tune, don't hope</h2>
<p>COCO knows what a cow is from the side. From 60 meters above, it barely knows anything. A few hundred labeled aerial frames changed everything.</p>`,
    },
    {
      id: 'p-llm', slug: 'llm-to-perceive-rules-to-decide', status: 'published', date: daysAgo(18), minutes: 5, cover: '',
      title: 'LLM to perceive, rules to decide',
      excerpt: 'Building Outfitly.AI taught me to use the model where it shines and keep decisions deterministic.',
      category: 'AI', tags: ['llm', 'architecture', 'python'],
      content: `<p>The model looks at a photo and says “navy wool sweater, formal-ish”. Great. Should it also decide what you wear with 4 °C and rain? Probably not.</p>
<h2>Split perception from policy</h2>
<p>Gemini classifies garments into a typed schema. Plain rules combine wardrobe, weather and feedback into outfits. The rules are testable; the prompt is small.</p>
<h2>Human in the loop on writes</h2>
<p>Anything that changes the wardrobe is confirmed by the user first. Cheap to build, and it kills a whole class of silent errors.</p>`,
    },
    {
      id: 'p-public', slug: 'learning-in-public', status: 'published', date: daysAgo(30), minutes: 4, cover: '',
      title: 'A small system for learning in public',
      excerpt: 'Tools matter less than rhythm. A daily log, a paper a week, and one long article a month.',
      category: 'Learning', tags: ['learning', 'workflow', 'writing'],
      content: `<p>This site is the system. It has three speeds.</p>
<h2>Daily: the log</h2><p>One line a day. Something I learned, read, or shipped. Streaks matter more than quality here.</p>
<h2>Weekly: a paper</h2><p>Read one paper, write a TL;DR and one takeaway I could use on Monday.</p>
<h2>Monthly: an essay</h2><p>When a theme keeps showing up in the log, it becomes an article.</p>`,
    },
  ],
  daily: [
    { id: 'd1', kind: 'til', title: 'SKIP LOCKED turns Postgres into a job queue', text: '`SELECT … FOR UPDATE SKIP LOCKED` lets many workers pull different rows without blocking each other. No Redis needed for small queues.', tags: ['postgres'], date: daysAgo(0), status: 'published' },
    { id: 'd2', kind: 'release', title: 'Shipped the new notebook', text: 'New version of this site: daily log, papers, picks, a 3D knowledge graph and a command palette (Ctrl/⌘ K).', tags: ['meta'], date: daysAgo(0), status: 'published' },
    { id: 'd3', kind: 'thought', title: 'Constraints are documentation that runs', text: 'A CHECK constraint explains a business rule and enforces it. A comment only does the first part.', tags: ['databases'], date: daysAgo(1), status: 'published' },
    { id: 'd4', kind: 'link', title: 'The Missing Semester (MIT)', text: 'Shell, editors, git, debugging — the stuff nobody teaches but everyone uses. Rewatching the git lecture.', url: 'https://missing.csail.mit.edu/', source: 'missing.csail.mit.edu', tags: ['learning'], date: daysAgo(1), status: 'published' },
    { id: 'd5', kind: 'til', title: 'Compose recomposition and stable types', text: 'Passing a plain List into a Composable can make it unstable. Immutable collections or @Immutable wrappers avoid useless recompositions.', tags: ['android', 'kotlin'], date: daysAgo(3), status: 'published' },
    { id: 'd6', kind: 'news', title: 'Reading about small language models on-device', text: 'Following the trend of running quantized models locally. Curious how far a 3B model goes for classification tasks like Outfitly.', tags: ['ai'], date: daysAgo(4), status: 'published' },
    { id: 'd7', kind: 'til', title: 'IoU threshold vs. track stability', text: 'Lowering the NMS IoU threshold reduced duplicate boxes on tightly grouped cattle, which made DeepSORT IDs noticeably more stable.', tags: ['cv'], date: daysAgo(6), status: 'published' },
    { id: 'd8', kind: 'thought', title: 'Write the error message first', text: 'Designing the 409 response before the happy path made the whole checkout API clearer.', tags: ['api'], date: daysAgo(8), status: 'published' },
  ],
  papers: [
    { id: 'pa1', title: 'Attention Is All You Need', authors: 'Vaswani et al.', venue: 'NeurIPS', year: '2017', url: 'https://arxiv.org/abs/1706.03762', readingStatus: 'read', rating: 5, category: 'NLP', tags: ['transformers', 'attention'], date: daysAgo(5), status: 'published',
      tldr: 'Replaces recurrence with self-attention, so every token can look at every other token in parallel. The architecture behind today’s LLMs.',
      takeaway: 'Positional encodings are the price you pay for dropping order — worth understanding before tuning context windows.' },
    { id: 'pa2', title: 'Simple Online and Realtime Tracking with a Deep Association Metric', authors: 'Wojke, Bewley, Paulus', venue: 'ICIP', year: '2017', url: 'https://arxiv.org/abs/1703.07402', readingStatus: 'read', rating: 4, category: 'Computer Vision', tags: ['tracking', 'deepsort'], date: daysAgo(12), status: 'published',
      tldr: 'DeepSORT: SORT’s Kalman filter + Hungarian matching, plus an appearance embedding, so tracks survive occlusions.',
      takeaway: 'Appearance features are what stop ID switches when two animals cross paths.' },
    { id: 'pa3', title: 'ReAct: Synergizing Reasoning and Acting in Language Models', authors: 'Yao et al.', venue: 'ICLR', year: '2023', url: 'https://arxiv.org/abs/2210.03629', readingStatus: 'reading', rating: 4, category: 'AI Agents', tags: ['agents', 'llm'], date: daysAgo(2), status: 'published',
      tldr: 'Interleave reasoning traces with tool calls. Thinking guides the actions; observations ground the thinking.' },
    { id: 'pa4', title: 'Dynamo: Amazon’s Highly Available Key-value Store', authors: 'DeCandia et al.', venue: 'SOSP', year: '2007', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', readingStatus: 'to-read', rating: 0, category: 'Distributed Systems', tags: ['databases', 'consistency'], date: daysAgo(1), status: 'published',
      tldr: 'Consistent hashing, vector clocks, sloppy quorums — the paper that shaped a generation of NoSQL stores.' },
    { id: 'pa5', title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', authors: 'Lewis et al.', venue: 'NeurIPS', year: '2020', url: 'https://arxiv.org/abs/2005.11401', readingStatus: 'read', rating: 4, category: 'NLP', tags: ['rag', 'retrieval'], date: daysAgo(20), status: 'published',
      tldr: 'Pair a generator with a retriever over a document index so answers cite fresh, external knowledge.' },
  ],
  recommendations: [
    { id: 'r1', kind: 'book', title: 'Designing Data-Intensive Applications', creator: 'Martin Kleppmann', url: 'https://dataintensive.net/', rating: 5, why: 'The best map of how databases, replication and streams actually behave. Read it twice.', tags: ['databases', 'systems'], date: daysAgo(3), status: 'published' },
    { id: 'r2', kind: 'book', title: 'A Philosophy of Software Design', creator: 'John Ousterhout', url: 'https://web.stanford.edu/~ouster/cgi-bin/book.php', rating: 5, why: 'Deep modules, shallow interfaces. Short, opinionated and changes how you review code.', tags: ['design'], date: daysAgo(10), status: 'published' },
    { id: 'r3', kind: 'course', title: 'The Missing Semester of Your CS Education', creator: 'MIT', url: 'https://missing.csail.mit.edu/', rating: 5, why: 'Practical tooling — shell, git, debugging — that saves hours every week.', tags: ['tools', 'learning'], date: daysAgo(1), status: 'published' },
    { id: 'r4', kind: 'tool', title: 'Excalidraw', creator: 'Open source', url: 'https://excalidraw.com/', rating: 4, why: 'Hand-drawn diagrams in seconds. My default for architecture sketches.', tags: ['diagrams'], date: daysAgo(14), status: 'published' },
    { id: 'r5', kind: 'repo', title: 'System Design Primer', creator: 'donnemartin', url: 'https://github.com/donnemartin/system-design-primer', rating: 4, why: 'A structured path through scalability concepts with diagrams and exercises.', tags: ['system design'], date: daysAgo(22), status: 'published' },
    { id: 'r6', kind: 'podcast', title: 'CoRecursive', creator: 'Adam Gordon Bell', url: 'https://corecursive.com/', rating: 4, why: 'Stories behind software. Great for long walks.', tags: ['stories'], date: daysAgo(16), status: 'published' },
  ],
  projects: [
    { id: 'pr1', title: 'DomiFlow', description: 'Delivery marketplace with customer, merchant, courier and admin roles on a transactional Spring Boot + PostgreSQL core.', technologies: ['Java 17', 'Spring Boot', 'PostgreSQL', 'React'], githubUrl: 'https://github.com/Wls-barr17/domiflow-transaction-system', demoUrl: '', coverImage: '', progress: 'Shipped', pinned: true, pinOrder: 1, tags: [], date: daysAgo(40), status: 'published' },
    { id: 'pr2', title: 'AgroGuardian', description: 'Computer-vision pipeline that detects, tracks and counts cattle in drone video with YOLOv8 and DeepSORT.', technologies: ['Python', 'YOLOv8', 'DeepSORT', 'OpenCV'], githubUrl: 'https://github.com/Wls-barr17/agroguardian-cattle-detection-model', demoUrl: '', coverImage: '', progress: 'Shipped', pinned: true, pinOrder: 2, tags: [], date: daysAgo(25), status: 'published' },
    { id: 'pr3', title: 'Outfitly.AI', description: 'Telegram personal stylist: classifies your clothes with Gemini and builds outfits from your wardrobe and the weather.', technologies: ['Python', 'FastAPI', 'Gemini', 'Supabase'], githubUrl: 'https://github.com/Wls-barr17/outfitly-ai-telegram', demoUrl: '', coverImage: '', progress: 'In progress', pinned: true, pinOrder: 3, tags: [], date: daysAgo(7), status: 'published' },
    { id: 'pr4', title: 'HomeOS', description: 'Mobile app to run a household: maintenance, finances, laundry, budgets, lists and monthly dashboards.', technologies: ['Kotlin', 'Compose', 'Room', 'Spring Boot'], githubUrl: 'https://github.com/Wls-barr17/HomeOS', demoUrl: '', coverImage: '', progress: 'In progress', tags: [], date: daysAgo(60), status: 'published' },
    { id: 'pr5', title: 'BullyBlock UMB', description: 'Confidential bullying-report platform for a university, with a private student portal and a staff case-management CRM.', technologies: ['Web', 'Sessions + CSRF', 'RBAC'], githubUrl: 'https://github.com/Wls-barr17/bullying-reporting-system', demoUrl: '', coverImage: '', progress: 'Shipped', tags: [], date: daysAgo(90), status: 'published' },
    { id: 'pr6', title: 'Gym Scanner', description: 'Mobile app that recognizes gym equipment from the camera, suggests exercises for it and builds your own routines.', technologies: ['Mobile', 'Computer Vision'], githubUrl: 'https://github.com/Wls-barr17/gym-scanner-model', demoUrl: '', coverImage: '', progress: 'Exploring', tags: [], date: daysAgo(15), status: 'published' },
  ],
  videos: [
    { id: 'v1', title: 'How to organize ideas for better learning', description: 'A simple system for capturing and connecting notes.', youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', youtubeId: 'jfKfPfyJRdk', category: 'Learning', tags: ['notes', 'systems'], featured: true, date: daysAgo(11), status: 'published' },
  ],
  notes: [
    { id: 'n1', title: 'Clarity comes after writing', text: 'Do not wait for the perfect idea. Write to find it.', date: daysAgo(0), tags: ['writing'], status: 'published' },
    { id: 'n2', title: 'Context is the feature', text: 'Keeping context alongside a link makes it ten times more useful later.', date: daysAgo(2), tags: ['notes'], status: 'published' },
    { id: 'n3', title: 'Small, boring, daily', text: 'The streak is the product. Quality compounds out of quantity.', date: daysAgo(5), tags: ['habits'], status: 'published' },
  ],
  sections: baseSections,
};
