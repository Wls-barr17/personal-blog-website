# The Daily Barr — personal blog (v2, newspaper edition)

A personal blog with a newspaper-style layout, built with React, TypeScript, Vite, Framer Motion, Three.js and Firebase. The site ships **with no sample content**: everything comes from what you publish in the admin. The only exception is a fallback list of the projects from the portfolio, which shows until you publish your own projects.

- **Front page**: masthead with the date, a ticker of the latest daily entries, a lead story, secondary stories, a Daily Briefing column, then Reading Room, Recommended, Projects, Notes and Videos. Blocks only appear when they have content. Once there are at least 6 published items, a 3D "Map of Ideas" appears.
- **Daily** (`/daily`): briefing grouped by day (TIL, News, Link, Thought, Shipped).
- **Articles** (`/blog/:slug`): one URL per article, a drop cap, a table of contents, and copy buttons on code blocks.
- **Papers** (`/papers`), **Picks** (`/picks`), **Projects**, **Videos**, **Notes**, **Topics**.
- Day/night editions, search with `Ctrl/⌘ K` or `/`.
- **Admin** (`/admin`): not linked from the public site. Type the URL directly. Includes a quick "Today's log" box and an "Import my portfolio projects" button.

## Run locally

- Install Node.js 20+.
- Run `npm install`.
- Copy `.env.example` to `.env.local` and fill in your Firebase web app settings.
- Run `npm run dev` and open the Vite URL shown in the terminal.
- Run `npm run build` to create the production bundle in `dist/`.

The `.env.local` file is ignored by Git. Firebase web API keys identify the project; access is controlled by Authentication and Security Rules. Never put a Firebase Admin service-account key in the browser or commit it.

## Firebase setup

1. Enable **Authentication → Email/Password** and create your administrator account.
2. Create the Cloud Firestore database and enable Firebase Storage if image uploads are needed.
3. Grant the administrator account the custom claim `admin: true` from a trusted environment using Firebase Admin SDK. Sign out and back in after the claim is assigned.
4. From the project directory, deploy the rules with `firebase deploy --only firestore:rules`. Firebase Storage is not used: images are added by URL.
5. Build and deploy the site with `npm run build` and `firebase deploy --only hosting`.

Public clients subscribe in real time to published content in `posts`, `daily`, `papers`, `recommendations`, `videos`, `projects`, `notes`, and enabled `sections`. **After upgrading to v2, redeploy `firestore.rules`** so the new collections are readable. The global search searches loaded published articles, videos, projects, and notes, including article body text. Admin access and draft reads require Authentication plus the `admin` custom claim. The pin registry is admin-readable only; project writes validate the maximum of three pinned projects. Storage uploads require an admin claim and are limited to PNG, JPEG, WebP, or GIF files up to 10 MB.

## Environment variables

Set these values in `.env.local`:

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Restart the Vite server after changing environment variables. The app uses local demo data when Firebase is not configured. Demo content is not copied into Firestore automatically.

## Firebase Admin claim example

Run this only in a trusted environment with Firebase Admin SDK and credentials configured outside the frontend project:

```ts
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

initializeApp({ credential: applicationDefault(), projectId: 'notebook-personal-17' });
const auth = getAuth();
const user = await auth.getUserByEmail('YOUR_ADMIN_EMAIL');
await auth.setCustomUserClaims(user.uid, { admin: true });
```

## Key files

- `src/App.tsx` — routes and layout.
- `src/pages/*` — public pages. `src/admin/*` — CMS (fields per collection in `schema.ts`).
- `src/components/KnowledgeGraph.tsx` — 3D graph (Three.js, lazy-loaded). `Background.tsx` — animated background.
- `src/lib/store.tsx` — data state (Firestore or localStorage). `src/data/demo.ts` — demo content.
- `src/firebase-services.ts` — typed Firestore listeners, writes, pin transactions, and media uploads.
- `src/firebase.ts` — Firebase initialization.
- `src/styles.css` — design system, themes, and responsive layout.
- `firestore.rules` — deployed access controls (`storage.rules` is kept but not deployed).
