# The Daily *Barr*

A personal newspaper by **Wilson Barrera**: a daily briefing of what I learn, the papers I read, the things I recommend and the projects I build.

Built with React, TypeScript, Vite, Framer Motion, Three.js and Firebase (Auth + Firestore + Hosting).

![Front page](docs/screenshots/home.png)

## Screenshots

| Night edition | Leer en español |
| --- | --- |
| ![Night edition](docs/screenshots/home-dark.png) | ![Spanish edition](docs/screenshots/home-es.png) |

<details>
<summary><b>Full front page</b></summary>

![Full front page](docs/screenshots/home-full.png)

</details>

<details>
<summary><b>Admin panel</b></summary>

![Admin](docs/screenshots/admin.png)

</details>

## Features

- **Front page**: a large hero with an animated SVG robot (it floats, blinks and follows the cursor), then today's Daily with its photo, recent articles, featured videos, *Who I Am*, projects, papers, picks and notes. Empty sections show a short "coming soon" note.
- **Sections**: Daily, Articles, Papers, Picks, Projects, Videos, Notes and Topics. Each one has a compact title column on the left and its content on the right.
- **Articles** (`/blog/:slug`): drop cap, table of contents, copy buttons on code blocks and related reading.
- **Map of Ideas**: a 3D graph (Three.js, lazy-loaded) that appears once there are at least 6 published items.
- **English / Spanish**: the `EN / ES` switch in the header translates the interface and dates. The first visit follows the browser language. What you write is shown as you wrote it.
- **Day and night editions**, plus a search over titles and text (menu → *Search*, or `Ctrl/⌘ K` and `/`).
- **No invented content**: everything comes from the admin. The only exception is the list of portfolio projects, which is shown until you publish your own.

## Admin

The admin lives at `/admin` and is **not linked** from the public site.

- With Firebase configured, it asks for your email and password. Only accounts with the `admin: true` custom claim can get in.
- *Today's log* box: the first line is the title, the rest is the text. `Ctrl + Enter` publishes it.
- One editor per collection, with drafts, tags, dates and a rating.
- Images are added **by link**. Use a direct image address that usually ends in `.jpg`, `.png` or `.webp`: right-click the image and choose "Copy image address". The editor warns you when a link is not an image.
- The **Import my portfolio projects** button copies the portfolio projects into Firestore so you can edit them.

Without Firebase keys the site runs in **local mode**: the admin opens without a login and saves only in that browser.

## Run locally

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase web app settings
npm run dev
```

`.env.local` is ignored by Git. Restart `npm run dev` after changing it.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

The values come from Firebase Console → Project settings → Your apps → Web app. They identify the project and are not secret: Firestore rules and the admin claim protect the data.

## Deploy to Firebase

1. **Authentication**: enable *Email/Password* and create your user.
2. **Admin claim**: give your user `admin: true` once. Run this from a folder outside the project, with a service-account key downloaded from *Project settings → Service accounts*:

   ```js
   // set-admin.mjs — run: node set-admin.mjs you@example.com
   import { initializeApp, cert } from 'firebase-admin/app';
   import { getAuth } from 'firebase-admin/auth';
   import { readFileSync } from 'fs';
   initializeApp({ credential: cert(JSON.parse(readFileSync('./service-account.json', 'utf8'))) });
   const user = await getAuth().getUserByEmail(process.argv[2]);
   await getAuth().setCustomUserClaims(user.uid, { admin: true });
   ```

   Delete `service-account.json` afterwards. Never commit it or put it in the frontend.
3. **Rules**: `firebase deploy --only firestore:rules`
4. **Site**: `npm run build` and then `firebase deploy --only hosting`

Firebase Storage is not used. Content you publish from the admin appears immediately, without redeploying. Redeploy only when the code changes.

## Project structure

| Path | What it is |
| --- | --- |
| `src/App.tsx` | Routes, header and footer, search, theme |
| `src/pages/Home.tsx` | Front page |
| `src/pages/Daily.tsx`, `Articles.tsx`, `Collections.tsx` | Section pages |
| `src/components/Layout.tsx` | Header, menu and footer |
| `src/components/Robot.tsx` | Animated SVG mascot |
| `src/components/KnowledgeGraph.tsx` | 3D map of ideas |
| `src/components/CommandPalette.tsx` | Search over titles and text |
| `src/lib/i18n.tsx` | English → Spanish dictionary and language switch |
| `src/lib/store.tsx` | Data from Firestore (or from the browser in local mode) |
| `src/data/demo.ts` | Portfolio projects used as a fallback |
| `src/admin/Admin.tsx`, `schema.ts` | Admin panel and the fields of each collection |
| `src/firebase.ts`, `src/firebase-services.ts` | Firebase setup, listeners and writes |
| `src/styles.css` | Newspaper design system, themes and responsive layout |
| `firestore.rules` | Access rules |

### Translating text

Every interface string is written in English and translated in `src/lib/i18n.tsx`, a list of `'English': 'Español'` pairs. To change a translation, edit the right-hand side. Text without an entry is shown in English.
