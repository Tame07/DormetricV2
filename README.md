# DormMetric – Student Housing & Analytics

**IT 314 Web Systems and Technologies · Final Project 2026 · Track: Business Analytics (BA)**

DormMetric helps BatStateU Alangilan students find student-friendly dormitories, and lets dorm owners
publish their available rooms. Listings, accounts, inquiries and market analytics are stored in a real
database and served through a Node.js + Express REST API. The look of the website is unchanged from the
original prototype.

## 1. Run it locally

Requirements: **Node.js 22.13 or newer** (https://nodejs.org – choose LTS).

```bash
npm install
npm start
```

Open http://localhost:3000. This package includes your existing `data/dormmetric.db` and uploaded photos. On startup, a safe migration adds the accepted-inquiry state and reviews table while retaining existing users, dorms, inquiries, and saved listings. Demo data is seeded only if the database is empty.

| Account | Email | Password |
|---|---|---|
| Dorm owner (owns 6 dorms) | `owner@dormmetric.test` | `Owner123!` |
| Dorm owner (owns 6 dorms) | `owner2@dormmetric.test` | `Owner123!` |
| Student | `student@dormmetric.test` | `Student123!` |

Anyone can also **Sign up** as a Student or Dormitory owner from the website.

`npm run reset-db` wipes everything and re-adds the demo data (do this before your presentation if you want a clean start).

## 2. What each user can do

**Visitor** – browse, search, filter, sort and compare dorms; view the live market analytics.

**Student** – everything above, plus: save dorms to a shortlist that is kept in the database, send a
"Request owner contact" message, and track the status of requests under **My account**, and submit a one-time 1–5-star rating and written review after an owner accepts an inquiry. Acceptance is recorded with a timestamp, so the student can still review if the owner later closes the inquiry.

**Dorm owner** (Owner dashboard) –
- **Overview:** views, inquiries, and how each listing's rent compares with the market average for the same room type
- **Add / edit listing:** name, location, rent, utilities, room type, spaces, distance, description, amenities, photo upload (or link)
- **My listings:** quick `−` / `+` to update available spaces, hide/publish, edit, delete – changes appear immediately on the public *Find Dorms* page
- **Inquiries:** see the students who contacted you (name, email, phone, message) and mark them New / Contacted / Accepted / Closed. Once accepted, the student can submit one rating and written review for that inquiry.

## 3. Project structure

```
server.js              Express app: security headers, routes, static files, error handling
src/adapters/output/database/  SQLite connection, migrations, and repository adapters
src/auth.js            Password hashing (scrypt), signed session cookie, role middleware, rate limiter
src/validate.js        Input validation for sign-up, listings, inquiries
src/images.js          Safe photo upload (type + size + file-signature checks)
src/models.js          Dorm queries and market analytics (SQL aggregates)
src/seed.js            Demo data (the original 12 dorms + demo accounts)
src/adapters/input/http/routes/  Express input adapters for auth, public, user, owner, and reviews
src/application/       Ports and use cases for dorm queries and student reviews
src/infrastructure/   Dependency wiring / composition root
public/                Front-end: index.html, styles.css, script.js (calls the API)
data/                  Created automatically – database file and uploaded photos
```

## 4. Database (SQLite)

| Table | Purpose | Key columns |
|---|---|---|
| `users` | Student and owner accounts | name, email (unique), password_hash, role |
| `dorms` | Listings posted by owners | owner_id → users, name, location, price, utilities, room_type, spaces, distance_km, rating, description, image, is_published, views |
| `dorm_amenities` | Amenities per dorm (many-to-many) | dorm_id → dorms, amenity |
| `saved_dorms` | Student shortlists | user_id → users, dorm_id → dorms |
| `inquiries` | "Request owner contact" messages | dorm_id → dorms, student_id → users, message, phone, status, accepted_at |
| `reviews` | Student ratings and written feedback | dorm_id → dorms, student_id → users, inquiry_id → inquiries (unique), rating, comment |

Relationships: one owner → many dorms · one dorm → many amenities / inquiries · many students ↔ many saved dorms.
Deleting a dorm or user cascades to its related rows.

## 5. REST API

Base path `/api`. Login uses an HTTP-only cookie. Errors are JSON: `{ "error": "...", "details": { field: "..." } }`.

| Method & path | Access | Description |
|---|---|---|
| `GET /health` | public | Health check |
| `GET /dorms` · `GET /dorms/:id` | public | Published listings |
| `POST /dorms/:id/view` | public | Count a "details opened" view |
| `GET /analytics` | public | Avg rent by room type, amenity counts, totals (SQL aggregates) |
| `POST /auth/signup` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` | public | Accounts and session |
| `GET /saved` · `PUT /saved/:id` · `DELETE /saved/:id` | logged in | Shortlist |
| `POST /inquiries` · `GET /me/inquiries` · `POST /me/inquiries/:id/review` | student | Contact owners, track requests, and review accepted inquiries |
| `GET /dorms/:id/reviews` | public | Read student reviews for a dormitory |
| `GET/POST /owner/dorms` · `PUT/PATCH/DELETE /owner/dorms/:id` | owner | Manage own listings only |
| `GET /owner/inquiries` · `PATCH /owner/inquiries/:id` | owner | Inquiries about own dorms |
| `GET /owner/analytics` | owner | Views, inquiries, rent vs market per listing |

## 6. Security built in

- Passwords hashed with scrypt (never stored in plain text); generic "incorrect email or password" message
- Signed, HTTP-only, SameSite cookie sessions; secure flag in production
- Owners can only read/change **their own** listings and inquiries; students cannot call owner routes
- All inputs validated on the server; every database query is parameterised (no SQL injection); output is HTML-escaped in the browser
- Login/sign-up rate limiting, cross-origin write requests blocked, uploads limited to real PNG/JPG/WebP files under 2 MB

## 7. Publishing the website

A Node.js backend needs a Node host (GitHub Pages / Netlify static hosting will **not** work).
Example with **Render.com** (free tier available):

1. Push this folder to a GitHub repository (`node_modules` and `data` are already git-ignored).
2. Render → **New → Web Service** → choose the repo. Build command `npm install`, start command `npm start`.
3. Environment variables: `NODE_ENV=production`, `SESSION_SECRET=<long random text>`, `DATA_DIR=/var/data`.
4. Add a **Disk** mounted at `/var/data` so the database and uploaded photos survive restarts
   (free instances without a disk reset their data on every restart – fine for a demo, not for real use).

Railway, Fly.io or any VPS work the same way: `npm install`, `npm start`, set the variables above.
Set `SEED_DEMO_DATA=false` if you want a clean database without the demo dorms.

## 8. Changes made to the original prototype

- `script.js`: the hard-coded `dorms` array was replaced by API calls; log in / sign up, shortlist, inquiry form and the owner dashboard were added.
- `index.html`: only wording changed where it said "sample / demo" (e.g. "Active listings", "Live market snapshot") plus a favicon.
- `styles.css`: all original rules are untouched; dashboard, forms, and student-review styles are **appended at the end**.
- Student reviews: owners can mark an inquiry **Accepted**; the student then gets one review form for that inquiry. Review submission is tied to the authenticated student and accepted inquiry, duplicate submissions are blocked, and dorm averages are recalculated from submitted reviews.

## 9. Possible future work

Email notifications, an admin
approval step for new owners, a map view, and moving from SQLite to PostgreSQL for large-scale use.

## 10. Team (fill in before submission)

| Member | Role | Responsibilities |
|---|---|---|
| _Name 1_ | Back-end developer | Express API, database, authentication |
| _Name 2_ | Front-end developer | Dashboard UI, API integration, responsiveness |
| _Name 3_ | Designer / analyst | UI, analytics section, documentation, testing |

---

## Architecture: Hexagonal (Ports and Adapters) migration

This version introduces Ports-and-Adapters boundaries for public dormitory read/query flows and student review operations. Existing HTTP contracts and visual design are retained; the SQLite schema receives a backward-compatible migration for accepted inquiries and reviews.

### New architecture areas

```text
src/
├── domain/                         # Domain entities and domain rules
├── application/
│   ├── ports/                      # Interfaces required by application use cases
│   └── use-cases/                  # Application actions, independent of Express/SQLite
├── adapters/
│   ├── input/http/routes/          # Express driving adapters (existing API endpoints)
│   └── output/database/            # SQLite driven adapters and connection
└── infrastructure/
    └── container.js                # Composition root: injects concrete adapters into use cases
```

### Implemented port/use-case path

- `application/ports/DormReadRepository.js` defines the output port.
- `application/use-cases/GetPublishedDorms.js`, `GetDormDetails.js`, and `GetMarketAnalytics.js` implement application actions.
- `adapters/output/database/SQLiteDormReadRepository.js` implements the port using the existing SQLite database.
- `application/ports/ReviewRepository.js` defines the student review persistence port.
- `application/use-cases/ListStudentInquiries.js`, `ListDormReviews.js`, `SubmitReview.js`, and `UpdateInquiryStatus.js` define the inquiry/review application actions.
- `adapters/output/database/SQLiteReviewRepository.js` implements the inquiry/review persistence port using SQLite, including the owner-accepted status transition.
- `infrastructure/container.js` wires concrete repositories to the use cases.
- The public dorm routes and review HTTP adapter call these use cases; existing frontend API behavior is retained.

### Compatibility and remaining migration work

The existing API routes for authentication, owner management, student saved listings/inquiries, and some administrative write operations still contain legacy SQL access. They were retained to avoid changing established behavior and response contracts in this migration pass. Therefore this package is a **working Hexagonal Architecture migration foundation, not yet a fully isolated hexagonal implementation of every use case**. To complete the architecture strictly, move those remaining SQL operations behind repository ports and move their business rules into application use cases. The frontend and database schema do not need to change for that work.

### Runtime

- Node.js `>=22.13.0` (uses the built-in `node:sqlite` module)
- `npm install`
- `npm start`

Existing database records are preserved. Startup performs an additive/rebuild migration of the inquiries status constraint and adds `accepted_at` plus the `reviews` table. The session secret is intentionally not distributed; the application creates a new local secret on first startup unless `SESSION_SECRET` is configured in the environment.
"# DormetricV2" 

## Premium redesign and interactive dorm maps

This update refreshes the visual theme to warm white, deep maroon, and restrained red accents while retaining the existing student, owner, inquiry, review, saved-listing, and analytics workflows.

### Interactive location maps

- Dormitory owners can search for an address/landmark or click the map to pin the property's exact location when adding or editing a listing.
- The pin can be dragged to refine its position. The saved latitude and longitude are stored with the dorm record.
- Students see an interactive OpenStreetMap/Leaflet map and a Google Maps directions link in the dormitory's **View details** window when an exact pin exists.
- Existing dormitories are migrated automatically with nullable `latitude` and `longitude` fields. Existing locations are not guessed or silently geocoded; owners must add the exact pin themselves.
- Leaflet and map tiles are loaded from their public CDNs. The owner address search uses the OpenStreetMap Nominatim search service.

### Updating an existing deployment

1. Back up your existing persistent `data` directory before deploying.
2. Replace the application source with this updated project, keeping your existing `.env` values and persistent `data` directory.
3. Install dependencies with `npm install` if needed.
4. Start the app with `npm start` (Render will run the configured start command).
5. The database startup migration adds the two nullable coordinate columns without deleting existing dormitory, account, inquiry, or review records.
6. Sign in as each dormitory owner, open **Owner dashboard → My listings → Edit**, and pin the exact location on the map. Save the listing.
7. Open **Find Dorms → View details** as a student to verify the map and directions link.

Do not upload `.env`, `.git`, `node_modules`, or the local `data` folder to a public repository. Configure secrets and the persistent disk path through your hosting provider.
