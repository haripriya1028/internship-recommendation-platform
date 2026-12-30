# Internship Recommendation Platform

A full-stack MERN application that helps students find internships they are eligible for. A rule-based scorer shortlists the best matches from the internship catalogue, then the Gemini API re-ranks the shortlist and writes a short reason for each recommendation. Results are cached per user in MongoDB, and students can track the status of every internship they apply to.

**Live demo:** https://internship-recommendation-platform-seven.vercel.app

## Features

**Students**
- Register and log in (JWT authentication)
- Create and edit a profile: branch, year, CGPA, skills, interests
- Get AI-ranked internship recommendations with a score and a reason for each
- Browse every internship and open the application link
- Track applications through a status pipeline: `viewed`, `applied`, `in progress`, `accepted`, `rejected`

**Admins**
- Create, update and delete internship listings from an admin dashboard
- Admin-only routes enforced on the server, not just hidden in the UI

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas with Mongoose 9 |
| AI | Google Gemini API (`gemini-3.1-flash-lite`) called over REST |
| Auth | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs` |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Project Structure

```
internship-recommendation-platform/
├── client/                          # React frontend (Vite)
│   └── src/
│       ├── components/              # Navbar, ProtectedRoute, AdminRoute, InternshipCard, ApplicationLink, AuthForm
│       ├── pages/                   # Landing, Login, Register, Profile, EditProfile,
│       │                            # Recommendations, Applications, BrowseInternships, AdminDashboard
│       └── services/api.js          # Axios instance, attaches the JWT to every request
└── server/                          # Express backend
    ├── config/db.js                 # MongoDB connection
    ├── controllers/                 # auth, profile, internship, recommendation handlers
    ├── middleware/                  # authenticateUser, requireStudent, isAdmin
    ├── models/                      # User, Profile, Internship, Recommendation
    ├── routes/                      # auth, profile, internship, recommendation routes
    ├── services/geminiService.js    # Gemini prompt, request, response parsing
    ├── utils/generateToken.js       # JWT signing
    └── server.js
```

## How Recommendations Work

The recommender is a two-stage pipeline. Rules provide cheap, deterministic recall, and the LLM adds re-ranking and natural-language explanations. Only a shortlist is sent to the model, which keeps latency and token cost bounded as the catalogue grows.

`GET /api/recommendations/:userId`

1. **Authorize.** The caller must be a logged-in student, and the `userId` in the URL must match the token (admins are also allowed by the ownership helper).
2. **Check the cache.** A cached result is served immediately if it is not marked `stale` and `cacheExpiresAt` is in the future.
3. **Stage 1: rule-based scoring** of every internship against the student's profile:

   | Signal | Points |
   |---|---|
   | Skill overlap (matched skills / required skills) | up to 60 |
   | Branch is in the internship's eligible branches | 20 |
   | Student CGPA meets the minimum CGPA | 20 |
   | An interest appears in the title or description | 10 (bonus) |

   Scores are capped at 100, sorted, and the **top 15** form the shortlist.
4. **Stage 2: Gemini re-ranking.** The shortlist (only the fields the model needs, keyed by `_id`) and the student's profile go to Gemini in JSON mode. The model returns `id`, `score` (0-100) and `reason` for each internship. The request has a 20-second timeout and is retried once, with jitter, on a 503.
5. **Validate the output.** Each item must reference an `_id` from the shortlist, have a non-empty reason, and a finite score between 0 and 100. Invalid items are dropped. Results are merged back onto the shortlist **by `_id`**, never by title text, because the model can paraphrase.
6. **Fallback.** If Gemini fails or returns nothing usable, recommendations are built from the rule-based scores with a generated explanation, so the page never breaks.
7. **Filter and save.** Items scoring below 50 are removed (unless the student is already tracking them). The result is stored with its source (`Gemini` or `rule-based`).

### Caching and invalidation

Recommendations are stored per user in the `Recommendation` collection.

- **TTL:** Gemini results are cached for 24 hours. Fallback results are cached for only 60 seconds, so Gemini is retried soon.
- **Invalidation:** a profile update marks that user's cache `stale`. Creating, updating or deleting an internship marks every user's cache `stale`.
- **`stale` instead of delete:** application statuses live in the same document, so regenerating recommendations never wipes a student's progress. Previous statuses are carried over, and tracked internships that dropped out of the new results are kept.
- Status updates are saved with `timestamps: false`, so they do not reset the cache timer.

## Application Tracking

Each recommendation (or internship opened from Browse) carries a status: `not viewed`, `viewed`, `applied`, `in progress`, `accepted`, `rejected`. Opening an application link again does not downgrade a status that has already progressed.

## Authentication and Authorization

- Passwords are hashed with `bcryptjs` (salted) before storage.
- Login returns a JWT containing `{ id, role }`, signed with `JWT_SECRET`, valid for 30 days.
- Registration only accepts `name`, `email` and `password`. The role defaults to `student`, so a user cannot grant themselves admin access. There is no admin sign-up endpoint; an admin is created by setting a user's `role` to `admin` in the database.
- `authenticateUser` verifies the `Authorization: Bearer <token>` header and attaches the payload to `req.user`.
- `requireStudent` and `isAdmin` check the role. Controllers also check ownership, so a student can only read and change their own data.
- On the client, `ProtectedRoute` and `AdminRoute` gate pages. These are a convenience only; the server enforces access.

## API Reference

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a student account |
| POST | `/api/auth/login` | Public | Log in, returns user info and a JWT |
| GET | `/api/auth/admin-session` | Admin | Verify an admin session (204) |
| POST | `/api/profile` | Student | Create own profile |
| GET | `/api/profile/:userId` | Student (own) | Get a profile |
| PUT | `/api/profile/:userId` | Student (own) | Update a profile and mark recommendations stale |
| GET | `/api/internships` | Public | List all internships |
| POST | `/api/internships` | Admin | Create an internship, marks all recommendations stale |
| PUT | `/api/internships/:id` | Admin | Update an internship, marks all recommendations stale |
| DELETE | `/api/internships/:id` | Admin | Delete an internship, marks all recommendations stale |
| GET | `/api/recommendations/:userId` | Student (own) | Get cached or freshly generated recommendations |
| GET | `/api/recommendations/:userId/applications` | Authenticated (own) | List internships the student is tracking |
| PATCH | `/api/recommendations/:userId/:internshipId/status` | Authenticated (own or admin) | Update an application status |

## Data Models (simplified)

```js
// User
{ name, email (unique), password (hashed), branch, year, skills: [String], role: "student" | "admin" }

// Profile
{ user: ObjectId -> User, branch, year, cgpa, skills: [String], interests: [String] }

// Internship   (indexed on company, title, minimumCGPA)
{ title, company, location, skillsRequired: [String], minimumCGPA,
  eligibleBranches: [String], description, link }

// Recommendation   (one document per user)
{ user: ObjectId -> User (unique), stale, cacheSource: "Gemini" | "rule-based", cacheExpiresAt,
  recommendations: [{ title, company, ..., matchedSkills, ruleBasedScore, score, reason,
                      recommended, status }] }
```

## Setup

**Prerequisites:** Node.js, a MongoDB Atlas (or local MongoDB) connection string, and a Gemini API key.

**Backend**
```bash
cd server
npm install
```
Create `server/.env`:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```
```bash
node server.js
```

**Frontend**
```bash
cd client
npm install
npm run dev
```
The client talks to the backend through the base URL set in `client/src/services/api.js` (`http://localhost:5000/api` by default). Change it there when pointing the client at a deployed backend.

## Design Decisions

- **Two stages instead of sending everything to the LLM.** Rules keep recall deterministic and cheap, and the model only ranks and explains a shortlist.
- **Merge model output by `_id`.** Free-text matching breaks when the model rewords a title.
- **Never trust model output.** The response is parsed defensively and validated field by field, and there is a rule-based fallback.
- **`stale` flag instead of deleting cache.** It preserves application tracking while still regenerating recommendations.
- **Gemini over plain REST (`fetch`).** The SDK returned 401 for the newer API key format, so the REST endpoint is called directly, with an explicit timeout and a single retry.

## Known Limitations and Planned Work

- The JWT is kept in `localStorage` (exposed to XSS), lasts 30 days, and cannot be revoked. Planned: short-lived access tokens with refresh tokens, or an httpOnly cookie.
- No rate limiting on login or on the recommendation endpoint, so repeated profile edits can trigger repeated Gemini calls.
- CORS is open to all origins, and some error responses return the raw error message.
- Profile skills and interests are user-supplied text placed in the Gemini prompt. Output validation limits the impact (ids must come from the shortlist, scores are bounded), but input sanitisation and injection-pattern checks are planned.
- Two simultaneous cache misses for the same user can each call Gemini. A per-user lock would prevent this.
- No automated tests yet. Planned: unit tests for the scoring function and for parsing and validating malformed model output.
- Pagination for the internship list and admin dashboard.
