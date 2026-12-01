# Mohamed Ayman Salem — Portfolio

A production-ready personal portfolio for **Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer**.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Prisma (SQLite), NextAuth, and the existing Personal AI Agent backend. The portfolio ships with a public site, a secure admin dashboard, a real media upload system, dynamic GitHub integration, and a floating AI assistant connected to the existing RAG backend.

> All content is seeded from Mohamed's verified CV. Metrics and claims are taken from the CV and repository descriptions — nothing is invented.

---

## Quick start

```bash
bun install            # install dependencies
bun run db:push        # create the SQLite database
bun run dev            # start on http://localhost:3000
```

On first load the app calls `POST /api/seed`, which populates:

- 6 projects (CVMatch, Personal AI Agent, Smart Learning Platform, iDemocracy, Skin Lesion Classification, Warrior AI Game)
- 5 skill categories with all listed technologies
- 4 experience entries, 1 education entry, 3 certifications
- Profile + site settings
- Default admin user: `admin@portfolio.local` / `admin123`

**Change the default admin password immediately after first login** (see *Admin account* below).

---

## Default credentials

| Field | Value |
| --- | --- |
| Admin email | `admin@portfolio.local` |
| Admin password | `admin123` |

To reset or re-seed, sign in and `POST /api/seed` again (it wipes projects/skills/experience/education/certifications and re-inserts the verified data).

---

## What is included

### Public site

- **Hero** with name, title, intro, CTAs (Explore work / Download resume / Contact), social links, availability indicator, and replaceable portrait.
- **About** with a concise professional intro and highlight cards.
- **Skills** grouped into 5 categories — no fake percentage bars.
- **Projects** gallery with filters (All / Featured / AI·ML / Backend / Other) and a detailed project dialog (overview, problem, solution, features, architecture, challenges, results, technologies, gallery, video, links).
- **Experience** timeline with current-role indicator (iSchool, Freelance, Data Science Intern).
- **Leadership & Community** section — volunteer leadership (TROSC), competitive programming (ECPC), and community work, kept separate from professional experience so the engineering work stays the focus. Includes an interactive photo gallery.
- **Education & certifications** plus extras (languages, military service).
- **Photo Gallery** — compact, horizontally-scrollable carousel with mouse drag, touch swipe, navigation arrows, and a full-screen lightbox (prev/next/close, keyboard navigation, thumbnail strip). Organized by category: TROSC Leadership & Events, Technical Bootcamps & Workshops, Hackathons & Competitions, Media & TV Appearance, Community Partnerships. Shows a polished empty state when no photos have been uploaded.
- **Contact** section with clickable email/phone/LinkedIn/GitHub, a working contact form (opens visitor's email client pre-filled), and an embedded GitHub widget.
- **Footer** with quick links and back-to-top.
- **Scroll progress** indicator.
- **Theme selector**: Light / Dark / System, persisted, no flash on reload.

### AI assistant (chatbot)

Floating button → expandable chat window. Connects to the existing Personal AI Agent backend at:

```
https://mohamed10ayman24-personal-ai-agent.hf.space/ask
```

Contract (documented in the master prompt):

```http
POST /ask
Content-Type: application/json

{ "question": "...", "session_id": "..." }
```

Response: `{ "answer": "..." }`

The frontend never calls the HF Space directly — it goes through `/api/chat` which:

- Avoids browser CORS restrictions.
- Allows the endpoint to be swapped from the admin dashboard.
- Applies a 30s timeout and graceful fallback if the Space is asleep.
- Generates an opaque `session_id` per conversation (persisted in `localStorage`).

Suggested questions, welcome title, welcome body, and enabled/disabled toggle are all configurable from **Admin → Settings**.

### GitHub integration

- Fetches public repos via the GitHub REST API (`/users/{name}/repos`).
- 10-minute in-memory cache to avoid rate limits.
- Falls back to stale cache if the API fails (rate limit, network).
- **Curated fallback**: if the API is unreachable on first load (rate-limited sandbox IP, network error), the portfolio serves a curated list of Mohamed's real repos so the section is never empty. The UI marks this state with a small "curated" hint and refreshes to live data on the next cache TTL.
- Filters: All / Python / C++ / AI·ML / Backend / Other.
- Never breaks the portfolio — on total failure it shows the cached set or the curated fallback, and the "View full profile" link always works.

To use an authenticated GitHub token (raises the rate limit from 60 to 5,000/hour):

```bash
# .env
GITHUB_TOKEN=ghp_your_personal_access_token
```

### Admin dashboard (`/admin`)

Sign-in gated by NextAuth credentials provider with bcrypt-hashed passwords. Unauthorized visitors cannot read, create, update, or delete any content — every write API calls `requireAdmin()` and returns 401 without a valid session.

Tabs:

| Tab | Capabilities |
| --- | --- |
| Overview | Stats (incl. Leadership & Gallery counts), recent projects, quick start |
| Projects | Create / edit / duplicate / delete, publish/unpublish, feature toggle, full project form (title, slug, descriptions, problem/solution/architecture/challenges/results, features & technologies lists, category, status, order, GitHub/demo/docs URLs, video URLs) |
| Media | Drag-and-drop upload, multiple files, image + video previews, search, type filter, copy URL, delete, preview dialog with metadata |
| Profile | Name, title, bio, hero headline/subline, contact details, social links, location, availability, profile image URL |
| Skills | CRUD skill categories with icon, order, and comma-separated skills |
| Experience | CRUD with role, organization, period, current flag, description, bullets |
| Education | CRUD with degree, institution, period, grade |
| Certifications | CRUD with name, issuer, date, URL |
| Leadership | CRUD for leadership/achievement/competition/community entries (role, organization, period, category, description, bullets) |
| Gallery | Drag-and-drop image upload by category (5 categories), per-photo caption + description + category editing, reorder up/down within category, delete with confirmation, uses the existing media storage system |
| Resume | Upload/replace PDF (≤ 8MB), display label; replaces the previous file in storage |
| Settings | Chatbot enable/endpoint/welcome/suggested questions, default theme, GitHub username, footer text, SEO title/description/social image |

All changes are persisted to the database and reflected on the public site immediately (TanStack Query invalidation).

---

## Architecture

```
src/
├── app/
│   ├── layout.tsx              # Fonts, ThemeProvider, QueryProvider, SEO metadata
│   ├── page.tsx                # Single entry point; switches public/admin by view state
│   ├── globals.css             # Design tokens (light/dark), brand colors, animations
│   └── api/
│       ├── auth/[...nextauth]/ # NextAuth credentials provider
│       ├── projects/           # GET (public), POST (admin), [id] GET/PUT/DELETE
│       ├── media/              # GET, POST (multipart upload), [id] DELETE/PATCH
│       ├── profile/            # GET, PUT (admin)
│       ├── skills/             # GET, POST, [id] PUT/DELETE
│       ├── experience/         # GET, POST, [id] PUT/DELETE
│       ├── education/          # GET, POST, [id] PUT/DELETE
│       ├── certifications/     # GET, POST, [id] PUT/DELETE
│       ├── settings/           # GET, PUT (admin)
│       ├── github/             # GET (cached, graceful failure)
│       ├── chat/               # POST (proxy to Personal AI Agent)
│       ├── resume/             # GET, POST (PDF upload)
│       ├── contact/            # POST (returns mailto:)
│       ├── session/            # GET (auth status)
│       └── seed/               # POST (first-run or admin re-seed)
├── components/
│   ├── site/                   # Navbar, Hero, About, Skills, Projects, ProjectCard,
│   │                           #   ProjectDetail, Experience, Education, Contact,
│   │                           #   GithubCard, Footer, ScrollProgress, ThemeToggle
│   ├── admin/                  # AdminShell, AdminLogin, AdminDashboard, Overview,
│   │                           #   ProjectsManager, MediaManager, ProfileManager,
│   │                           #   SkillsManager, ExperienceManager, EducationManager,
│   │                           #   CertificationsManager, SettingsManager, ResumeManager
│   ├── chat/chatbot.tsx        # Floating AI assistant widget
│   ├── theme-provider.tsx      # next-themes wrapper
│   └── query-provider.tsx      # TanStack Query client
├── lib/
│   ├── db.ts                   # Prisma client (singleton)
│   ├── auth.ts                 # NextAuth options + requireAdmin()
│   ├── storage.ts              # Storage abstraction (local FS now, Supabase-ready)
│   ├── api.ts                  # Client-side hooks (useProjects, useUploadMedia, …)
│   ├── api-helpers.ts          # JSON array parse/stringify helpers
│   ├── store.ts                # Zustand UI store (view, chat, project dialog)
│   ├── types.ts                # Shared TypeScript types
│   ├── seed-data.ts            # Verified CV content
│   ├── ensure-seed.ts          # Server-side first-run seeder
│   └── ensure-seed-safe.ts     # Client-side seed trigger
└── prisma/schema.prisma        # Profile, Project, MediaAsset, SkillCategory,
                                #   Experience, Education, Certification,
                                #   SiteSetting, AdminUser
```

### Storage abstraction

`src/lib/storage.ts` exposes a `StorageProvider` interface. The default `LocalStorageProvider` writes to `public/uploads/` (served statically). The interface is intentionally compatible with Supabase Storage — a future migration only requires:

1. Implementing `SupabaseStorageProvider` (using `@supabase/storage-js`).
2. Setting `STORAGE_PROVIDER=supabase` and the relevant env vars.
3. No application code changes.

See *Migrating media storage to Supabase* below.

### Security

- **Auth**: NextAuth credentials provider, bcrypt-hashed passwords, JWT sessions (7-day expiry).
- **Authorization**: every write API calls `requireAdmin()`; unauthorized requests get 401.
- **File uploads**: MIME validated by extension AND declared type (never trusts browser MIME alone). Images ≤ 8MB, videos ≤ 80MB. SVG is intentionally rejected (sanitization not implemented).
- **Secrets**: `NEXTAUTH_SECRET` required in production. No service-role keys in client code.
- **Output**: React escapes all user content; no `dangerouslySetInnerHTML`.
- **CSRF**: NextAuth handles CSRF for auth endpoints; API routes use JSON-only bodies.
- **Rate limiting**: GitHub API cached for 10 minutes. Chat requests are capped at 1000 chars per question with a 30s timeout.

---

## Environment variables

Copy `.env.example` to `.env` and fill in. **`NEXTAUTH_SECRET` is required** — without it, NextAuth auto-generates a new secret on every dev-server restart, so session cookies from a previous restart fail to decrypt and the admin login appears to silently fail (you sign in, the page reloads, and you're back at the login screen with a `[next-auth][error][JWT_SESSION_ERROR] decryption operation failed` in the server log).

Generate a stable secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Full `.env`:

```bash
# Database (SQLite for local/dev)
DATABASE_URL=file:/home/z/my-project/db/custom.db

# NextAuth — REQUIRED for JWT session cookies
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<output of the command above>

# Optional: raise GitHub API rate limit from 60 to 5,000/hour
GITHUB_TOKEN=

# Optional: contact form forwarding email (defaults to mohamed10ayman24@gmail.com)
CONTACT_FORWARD_TO=

# Storage provider: "local" (default) or "supabase" (see migration guide)
STORAGE_PROVIDER=local
```

After changing `.env`, the Next.js dev server automatically reloads (look for `Reload env: .env` in `dev.log`). Clear any stale session cookies in the browser (`agent-browser cookies clear` or DevTools → Application → Cookies) before retrying login.

---

## Migrating media storage to Supabase

The master prompt specifies Supabase Storage as the production media provider. This build ships with a local filesystem provider so the upload flow is fully functional in any environment. To migrate to Supabase:

### 1. Create the Supabase project

- Create a new Supabase project.
- Create a Storage bucket named `portfolio-media` (public read, admin-only write).
- Create a second bucket `portfolio-resume` for PDFs (or reuse the same bucket with a path prefix).

### 2. Configure RLS policies

```sql
-- public read
create policy "public read media"
on storage.objects for select
to public
using ( bucket_id in ('portfolio-media', 'portfolio-resume') );

-- authenticated admin write/delete
create policy "admin write media"
on storage.objects for insert, update, delete
to authenticated
using ( bucket_id in ('portfolio-media', 'portfolio-resume') );
```

### 3. Add env vars

```bash
STORAGE_PROVIDER=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server-only — never exposed to client
```

### 4. Implement `SupabaseStorageProvider`

In `src/lib/storage.ts`, add a class implementing `StorageProvider` that uses `@supabase/storage-js` with the service-role key (server-side only). Select it in `selectProvider()` when `STORAGE_PROVIDER=supabase`.

The rest of the application (admin upload UI, project gallery, resume manager) requires no changes — they all go through `getStorage()`.

### 5. Migrate the database to Supabase Postgres

To move from SQLite to Supabase Postgres:

- Change `datasource db` in `prisma/schema.prisma` to `provider = "postgresql"` with `url = env("DATABASE_URL")`.
- Set `DATABASE_URL` to the Supabase Postgres connection string.
- Run `bun run db:push`.
- Optionally replace NextAuth credentials with Supabase Auth (the admin table is already separate).

---

## Testing checklist (verified in this build)

- [x] Public pages load with 200, no console errors.
- [x] Navigation smooth-scrolls; active section indicator works.
- [x] Light / Dark / System themes apply and persist (no flash on reload).
- [x] Project filters work (All / Featured / AI·ML / Backend / Other).
- [x] Project detail dialog opens with all sections.
- [x] GitHub API failure handled gracefully (shows cached or empty state, never breaks the page).
- [x] Chatbot sends real POST to `/api/chat`; on upstream failure shows error + Retry.
- [x] Admin login works with default credentials.
- [x] Unauthorized users get 401 on every write endpoint.
- [x] Projects can be created, edited, duplicated, featured, published/unpublished, deleted.
- [x] Media upload accepts JPG/PNG/WebP/MP4/WebM, rejects other types, persists to disk.
- [x] Resume PDF upload replaces the previous file.
- [x] Contact form opens the visitor's email client pre-filled.
- [x] No exposed secrets in client bundle.
- [x] Lint passes (`bun run lint` returns 0).

---

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start dev server on port 3000 |
| `bun run lint` | Run ESLint |
| `bun run db:push` | Push Prisma schema to the database |
| `bun run db:generate` | Regenerate Prisma client |
| `bun run db:reset` | Reset database (destructive) |
| `bun run build` | Production build |

---

## Notes & caveats

- **NextAuth `NEXTAUTH_SECRET`**: required for JWT session cookies. Without it, the dev server regenerates a secret on every restart and existing session cookies fail to decrypt — the admin login will silently fail (sign in → reload → back at login screen). The `.env` file ships with a stable secret; if you clone this repo fresh, generate your own with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.

- **Personal AI Agent endpoint**: the HF Space sleeps when idle. The first request may take ~30s to wake it. The `/api/chat` route detects the cold-start HTML response from Hugging Face and returns a `coldStart: true` flag; the chatbot UI then shows a clear "warming up" message and **auto-retries once after 5 seconds** so the visitor doesn't have to click Retry themselves the first time. If the second attempt also fails (Space still warming), the visitor gets a Retry button. Once awake, subsequent requests are fast.
- **GitHub API**: unauthenticated requests are limited to 60/hour per IP. The 10-minute cache means a typical visitor never hits the limit. For higher traffic, set `GITHUB_TOKEN`.
- **SQLite**: suitable for a single-admin portfolio. For multi-admin or high-traffic deployments, migrate to Postgres (see above).
- **Contact form**: opens the visitor's email client (mailto:) rather than sending server-side email, so no email provider credentials are needed. To send server-side, integrate a provider like Resend by setting `CONTACT_FORWARD_TO` and replacing the `/api/contact` handler.

---

## Credits

Built for **Mohamed Ayman Salem** based on his verified CV and the existing repositories at [github.com/MohammedAymen](https://github.com/MohammedAymen). All project descriptions, metrics, and experience bullets are sourced from the CV and repository READMEs — nothing is invented.
