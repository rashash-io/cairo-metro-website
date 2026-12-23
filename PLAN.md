# Cairo Metro Website: Project Plan

Rebuild of the official Cairo Metro website (cairometro.gov.eg) with a modern, bilingual (Arabic/English), mobile-first site and a route planner.

---

## 1. Goals

- A fast, accessible, bilingual site (Arabic first, RTL) that works well on mid-range phones and mobile data.
- A **route planner**: choose two stations and get the route, transfers, number of stops, estimated time and fare.
- Content the admin team can manage themselves (blog posts, service alerts) without needing developers.
- A public API that a future mobile app or partner agencies can reuse.
- Maintainable long-term; currently built and run by one developer.

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js** (App Router, TypeScript) | SSG/ISR for fast, SEO-friendly content pages; Server Components |
| i18n | **next-intl** (`/ar`, `/en`) | Locale-based routing, RTL support |
| Styling | Tailwind CSS (logical properties, `rtl:` variants) | RTL-safe, consistent |
| UI components | **shadcn/ui** | Accessible, unstyled-first components built on Radix UI; copy-into-repo model fits RTL customisation |
| Backend API | **Express** (TypeScript) | Separate API for route planner/pathfinding; simple, widely known |
| Validation | Zod | Validates request query/body; types shared with frontend |
| API docs | OpenAPI via `zod-to-openapi` + Swagger UI | Documented API for future mobile app/partners |
| Database | **PostgreSQL + PostGIS** | Relational network data, integrity, geo queries, JSONB for flexible content |
| ORM | Prisma (or Drizzle) | Typed queries, migrations |
| Cache | Redis | Precomputed routes, alerts, rate limiting |
| File storage | MinIO (S3-compatible, runs in Docker) | Blog images, CVs (kept private) |
| CMS / Admin | Custom admin (Next.js pages + Express API, role-based) | Blog, jobs, applications, alerts |
| Maps | MapLibre / Leaflet + SVG schematic map | Interactive station map |
| Monorepo | Turborepo + pnpm | Shared types between web and api |
| Deployment | Docker Compose on a single Ubuntu VM, behind Nginx | Confirmed target environment |

## 3. Repository Structure

```
cairo-metro/
├── apps/
│   ├── frontend/         # Next.js site
│   │   └── app/[locale]/
│   │       ├── page.tsx              # Home
│   │       ├── planner/              # Route planner
│   │       ├── lines/[slug]/         # Line pages
│   │       ├── stations/[slug]/      # Station pages
│   │       ├── fares/
│   │       ├── blog/
│   │       ├── careers/
│   │       └── alerts/
│   └── backend/          # Express API (TypeScript)
│       └── src/
│           ├── app.ts            # Express app, middleware (helmet, cors, rate limit)
│           ├── server.ts         # starts server, loads graph into memory
│           ├── modules/          # one folder per feature:
│           │   ├── stations/     #   routes.ts, controller.ts, service.ts, schema.ts (Zod)
│           │   ├── lines/
│           │   ├── fares/
│           │   ├── route-planner/  # graph.ts, dijkstra.ts, service.ts, routes.ts
│           │   ├── alerts/
│           │   ├── blog/
│           │   ├── jobs/         # job posts + applications
│           │   ├── uploads/      # images, PDFs, CVs
│           │   ├── auth/
│           │   └── health/
│           ├── middleware/       # validate(zodSchema), errorHandler, auth, requireRole
│           └── lib/              # prisma client, redis client, logger
├── packages/
│   ├── shared/           # TS types, DTO shapes, constants
│   └── ui/               # Shared React components (optional)
├── infra/
│   ├── docker-compose.yml
│   └── nginx/
└── docs/
```

## 4. Data Model (PostgreSQL)

```
lines          (id, code, name_ar, name_en, color, status)
stations       (id, slug, name_ar, name_en, aliases[], location GEOGRAPHY(Point), facilities JSONB, status)
line_stations  (line_id, station_id, seq, travel_time_to_next_sec)
transfers      (from_station_id, to_station_id, from_line_id, to_line_id, walk_time_sec)
fare_bands     (id, min_stations, max_stations, price, rider_type)   -- static seed data; doesn't change
alerts         (id, type, title_ar, title_en, body JSONB, affected_station_ids[], affected_line_ids[], starts_at, ends_at)
users          (id, email, password_hash, role)   -- admin / editor / hr; staff only

-- Blog
blog_posts     (id, slug, title_ar, title_en, excerpt_ar, excerpt_en, body_ar JSONB, body_en JSONB,
                cover_image, category_id, author_id, status [draft|published|archived],
                published_at, created_at, updated_at, seo JSONB)
blog_categories(id, slug, name_ar, name_en)
blog_tags      (id, slug, name_ar, name_en)
blog_post_tags (post_id, tag_id)

-- Jobs
job_posts      (id, slug, title_ar, title_en, department, location, employment_type [full_time|part_time|contract|internship],
                description_ar JSONB, description_en JSONB, requirements_ar JSONB, requirements_en JSONB,
                vacancies, status [draft|open|closed], opens_at, closes_at, created_by, updated_at)
job_applications (id, job_id, full_name, email, phone, national_id_hash?, cv_file_key, cover_letter,
                status [received|reviewing|shortlisted|rejected|hired], notes, created_at)

-- Shared
media          (id, key, url, mime, size, uploaded_by, created_at)
audit_log      (id, user_id, action, entity, entity_id, diff JSONB, created_at)
```

Rules:
- Network and fare data are static reference data, seeded once from the official metro data; there's no editing UI for them. If something ever changes, it's updated via a migration/seed.
- Station names include aliases and spelling variants for search (e.g. "Shohadaa" / "Al-Shohadaa" / "الشهداء").
- Station `status` and alerts can close a station or segment, and the planner reads this.

## 5. Route Planner Design

**Graph**
- Nodes: (station, line) pairs. An interchange station gets one node per line.
- Edges: consecutive stations on a line (weight = travel time); transfer edges between lines at an interchange (weight = walk time + **transfer penalty**, e.g. 4–5 min).

**Algorithm**
- Load the graph into memory when the API starts (about 100 stations, tiny).
- **Dijkstra** from origin to destination. Results take microseconds.
- Optionally precompute every station pair (about 10k) into Redis, and rebuild when network data or alerts change.
- Skip closed stations or segments from active alerts.

**API**
```
GET /api/v1/route?from=<slug>&to=<slug>&lang=ar
→ {
    legs: [{ line, direction, boardAt, alightAt, stops: [...] }],
    transfers: [...],
    totalStops, estimatedMinutes,
    fare: { price, band },
    alerts: [...]
  }
GET /api/v1/stations?q=<text>        # fuzzy bilingual search
GET /api/v1/stations/nearest?lat&lng # PostGIS
```

**UI**
- Two searchable station pickers (Arabic/English, tolerant of spelling variants), plus a "swap" button and "use my location".
- Result as a vertical line diagram in each line's color, showing the direction (end-of-line station) and where to transfer.
- Fare shown prominently.
- Tap stations on the schematic map to choose origin and destination.
- Shareable URL (`/ar/planner?from=x&to=y`).

## 6. Site Pages

- Home: planner widget, active alerts, latest blog posts
- Route planner
- Lines: each line with its stations, schedule/frequency, map
- Stations: facilities, exits, accessibility, nearby places, map
- Fares and tickets: fare bands, subscriptions, rider categories
- Service alerts
- **Blog**: list with categories/tags, search, pagination; post page with cover, share links, related posts
- **Careers**: open jobs list (filter by department, type), job page with details and closing date, application form (CV upload)
- Rules / FAQ / contact
- Admin area (CMS)

### Admin: Blog and Jobs

| Feature | Blog | Jobs |
|---|---|---|
| Create / edit / delete | ✓ (rich text editor, Arabic + English tabs) | ✓ |
| Draft → publish / schedule | ✓ (`published_at` in future = scheduled) | ✓ open/close dates, auto-close via cron |
| Images / files | Cover + inline images | Optional attachments (PDF announcement) |
| Preview before publishing | ✓ | ✓ |
| Applications | — | List, filter, view & download CV, change status, add notes, export CSV |
| Who can do it | `admin`, `editor` | `admin`, `hr` |
| Audit trail | Every change in `audit_log` | Every change in `audit_log` |

Rich text: TipTap (stores JSON, renders safely; supports RTL). Uploads go to object storage (MinIO on-prem or S3-compatible); CVs are stored privately and served only to `hr`/`admin` through signed URLs.

### API (additions)
```
GET    /api/v1/blog?category&tag&q&page        # public, published only
GET    /api/v1/blog/:slug
GET    /api/v1/jobs?department&type&page        # public, open only
GET    /api/v1/jobs/:slug
POST   /api/v1/jobs/:slug/apply                 # multipart, rate-limited, CAPTCHA

# admin (auth + role middleware)
POST|PATCH|DELETE /api/v1/admin/blog[/:id]
POST|PATCH|DELETE /api/v1/admin/jobs[/:id]
GET    /api/v1/admin/jobs/:id/applications
PATCH  /api/v1/admin/applications/:id          # status, notes
POST   /api/v1/admin/uploads
```

Frontend: blog and job pages use ISR and are revalidated on demand (`revalidateTag`) when an admin publishes or edits, so changes appear immediately.

## 7. Non-Functional Requirements

- **Accessibility:** WCAG 2.1 AA, keyboard navigation, screen-reader labels in both languages, color is never the only signal (line colors also get line numbers).
- **Performance:** Lighthouse ≥ 90 on mobile; light JS; static/ISR pages; image optimization.
- **Applicant data:** CVs and personal data are stored privately (MinIO), visible only to `hr`/`admin`, and downloaded through short-lived signed URLs. Applications are kept until HR deletes them. Egypt's Personal Data Protection Law (Law 151/2020) still applies — show a short consent notice on the application form and let HR delete an applicant's data when asked.
- **Uploads:** check file type and size, scan for viruses (ClamAV), never serve uploads from the app server directly.
- **Security:** HTTPS, rate limiting, input validation (Zod middleware), helmet, admin behind auth and roles, audit log for admin content changes, dependency scanning.
- **SEO:** bilingual metadata, `hreflang`, sitemap, structured data.
- **Observability:** health checks, structured logs, error tracking.
- **Hosting:** a single Ubuntu VM running the whole stack with Docker Compose (Nginx, frontend, backend, Postgres+PostGIS, Redis, MinIO). Nginx terminates TLS. Set up automated Postgres backups with a tested restore, and document SSL renewal. A single VM is a single point of failure — plan backups and a rebuild procedure accordingly.

## 8. Roadmap

Development is done locally with Docker Compose; the production Ubuntu VM is set up near the end (Phase 6). Each phase ends with something that runs.

### Phase 1: Scaffold the frontend and backend (weeks 1–2)
Build and wire up both apps first, with placeholder content, so there's a running skeleton before any real data.
- [ ] Monorepo (Turborepo + pnpm) with `shared` package; local Docker Compose (Postgres + PostGIS, Redis, MinIO); CI lint/test/build
- [ ] **Frontend:** Next.js (App Router, TS), Tailwind, shadcn/ui (init with CSS variables, neutral base; RTL-verify each component before use), next-intl with `/ar` + `/en` and RTL, base layout (header, nav, footer, language switch), home page shell, and placeholder pages for planner / lines / stations / fares / blog / careers / alerts
- [ ] **Backend:** Express skeleton — `app.ts` (helmet, CORS, rate limit), `/health`, Zod `validate` middleware, central error handler, logger (pino), Prisma client wired up, Swagger UI
  - Note (2026-12-19): done except Prisma and Swagger UI, built early for the route planner (`backend/`, Express 5 + Zod 4, npm, not yet in a Turborepo). There's no database yet: network data is a copy of `frontend/lib/metro-lines.ts` in `backend/src/data/network.ts`, so keep the two in sync until `packages/shared` exists.
- [ ] Write the folder conventions (routes → controller → service) in `docs/`
- [ ] Frontend calls the backend `/health` end to end, confirming the two apps talk

### Phase 2: Network data and core API (weeks 2–3)
- [ ] Collect official network data: lines, station order, coordinates, travel times, fare bands
- [ ] Prisma schema + migrations
- [ ] Seed Lines 1, 2, 3 (+ interchanges, + fare bands)
- [ ] Stations, lines, fares routes with OpenAPI/Swagger docs
- [ ] Bilingual station search

### Phase 3: Route planner (weeks 3–4)
- [x] In-memory graph + Dijkstra with transfer penalty
  - Deviation: segment times are estimated from station distance (36 km/h average + 30 s dwell) until official travel times exist; transfer penalty is 5 min. `GET /api/v1/route?from&to` (the `lang` param was dropped; responses carry both names).
- [x] Fare calculation from fare bands
  - Deviation: placeholder bands in `backend/src/data/fares.ts` (8/10/15/20 EGP for ≤9/≤16/≤23/24+ stations). Confirm against the official table and seed `fare_bands` in Phase 2.
- [x] Unit tests on known routes (checked against the official metro map)
  - 10 tests in `backend/src/modules/route-planner/service.test.ts` (`npm test`). Re-check them once official data is seeded.
- [ ] Redis cache of precomputed pairs
- [x] Planner page + result diagram, station pickers, shareable URL
  - Done: `/[locale]/planner?from&to`, searchable bilingual spelling-tolerant pickers (shadcn Command), swap button, fare-first summary, vertical leg diagram, copy link, route drawn on the map; the home widget uses the same form. Not yet: "use my location" and tapping stations on the map to pick them.

### Phase 4: Public content pages (weeks 4–6)
- [ ] Line and station pages (ISR)
- [ ] Fares page, interactive schematic map
  - Note (2026-12-19, done early): `/[locale]/lines` has an interactive **Leaflet + OpenStreetMap** map. Each line is selectable from buttons, the map or the home page cards (`?line=line-N`), with station lists and interchanges. It uses placeholder data in `frontend/lib/metro-lines.ts` (approximate coordinates; Line 3 main line only, no branches). Swap in the official data and the API once Phase 2 is done. A schematic SVG view is still to do.
- [ ] Service alerts display, home page wired to real data

### Phase 5: Admin — auth, blog and jobs (weeks 6–8)
- [ ] Admin auth (JWT or sessions) and role middleware (`admin` / `editor` / `hr`)
- [ ] Scheduled jobs (node-cron) to expire alerts, auto-close job posts, and rebuild the route cache
- [ ] Service alerts management (create / edit / expire); alerts affect planner results
- [ ] Blog: admin editor (TipTap, ar/en), categories/tags, drafts, scheduling, public pages
- [ ] Jobs: admin CRUD, open/close dates, auto-close cron, public careers pages
  - Note (2026-12-23, public pages done early): `/[locale]/careers` lists open jobs with department and job-type filters (`?department=&type=`, shareable), plus "why work with us", "how to apply" and a free-to-apply anti-fraud notice. `/[locale]/careers/[slug]` shows the job, key facts, closing date and schema.org `JobPosting` JSON-LD; closed or unknown slugs return 404. Data is placeholder in `frontend/lib/jobs.ts` (8 open jobs, 1 closed, shaped like `job_posts`) for HR to replace; swap in `GET /api/v1/jobs` once it exists. Still to do: admin CRUD, auto-close cron, ISR revalidation.
- [ ] Job applications: form with CV upload, CAPTCHA, HR review screen, status changes, CSV export
  - Note (2026-12-23): the applicant-facing form is built (`frontend/components/careers/ApplicationForm.tsx`): name, email, Egyptian mobile (Arabic digits accepted), CV (PDF/DOC/DOCX, 5 MB, drag and drop), optional cover letter, Law 151/2020 consent, inline errors. It POSTs multipart to `/api/v1/jobs/:slug/apply` (`frontend/lib/careers-api.ts`). The backend doesn't have that route yet, so applicants currently see "Online applications aren't available yet". When building it, allow POST in the backend CORS config (currently `methods: ['GET']`), and return error codes the form knows: `job_closed`, `duplicate_application`, `file_too_large`, `invalid_file`. Still to do: the endpoint, MinIO storage, ClamAV, CAPTCHA, HR screens.
- [ ] Media uploads to MinIO, on-demand revalidation of pages

### Phase 6: Hardening, deploy and launch (weeks 8–10)
- [ ] Provision the Ubuntu VM; install Docker + Docker Compose; deploy the stack; Nginx + TLS
- [ ] Automated Postgres backups with a tested restore; off-VM backup copy
- [ ] Accessibility and performance audits
- [ ] Security review / penetration test per authority policy
- [ ] Test all user and admin flows end-to-end; migrate content from the old site
- [ ] Redirects from old URLs, launch, monitoring

### Later
- Nearest station from GPS, station facilities finder
- Live service status (WebSockets)
- LRT / monorail integration
- Mobile app on the same API
- Open data / public API for partners

## 9. Decisions

- **Hosting:** one Ubuntu VM, whole stack dockerized with Docker Compose, Nginx in front for TLS.
- **Network & fare data:** static — doesn't change. Seeded once; no admin editing needed.
- **Integrations:** none (no ticketing or operations systems to connect to).
- **Publishing:** no approval workflow — an author publishes directly.
- **Jobs:** posted and managed on the site. An `hr` account creates, edits and removes job posts and views, downloads and manages applications from the admin panel. Applications are kept until deleted.
- **Blog:** blog only (no separate news section). An `editor` account manages blog posts.
- **Team:** solo — one developer builds and runs everything. The week ranges below assume one person, so treat them as rough.

### Worth deciding before launch
- Two-factor auth on admin accounts (recommended for government logins).
- A backup location off the VM for the database and uploads, since the single VM is a single point of failure.
- Whether a separate staging environment is needed, or testing on the VM is enough.
