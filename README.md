# GigFlow

GigFlow is a full-stack MERN micro-gig marketplace where builders and clients can post scoped technical gigs, place competitive bids, send and accept offers, submit deliverables, and build verified split reputation—all from a single unified account.

---

## Features

### Authentication & Profiles
- Email/password registration and login with bcrypt hashing and `httpOnly` JWT cookies
- **Google OAuth 2.0 Sign-In** via Google Identity Services
- Password visibility toggle on auth forms
- Protected routes with `AuthProvider` and Redux Toolkit state

### Gig Discovery & Posting
- Post gigs with title, description, budget, category (`Frontend`, `Backend`, `Fullstack`, `UI/UX`, `Scripts`, `Other`), and interactive pill skill tags
- Filter open gigs by category, keyword search, skill tags, and minimum budget
- Strict data isolation: open gig listings exclude other users' bid IDs and assignment metadata; self-bidding and duplicate bids are blocked

### Offer → Accept/Decline & Full Gig Lifecycle
- **Offer-based hiring** instead of irreversible one-shot assignment:
  - `open` → `offered` (owner sends offer to a bidder; other bids remain pending)
  - `offered` → `in_progress` (freelancer accepts; other pending bids are automatically rejected) or back to `open` (freelancer declines)
  - `in_progress` → `submitted` (freelancer submits deliverable link & notes)
  - `submitted` → `completed` (owner approves deliverable)
- Atomic MongoDB updates (`findOneAndUpdate`) prevent double-booking race conditions and IDOR access

### Split Reputation & Reviews
- Separate **Client Rating** and **Freelancer Rating** tracked on each user profile
- Side-by-side bidder comparison showing freelancer rating, review count, bid price, and pitch
- Post-completion reviews (`1–5` stars + comment) unlocked only after a gig reaches `completed`

### UI & UX
- Editorial landing page with `Lora` serif typography, scroll reveals, animated bid-comparison card, and custom brand logos
- Responsive Tailwind CSS UI across all pages with native themed modals and toast notifications

---

## Tech Stack

### Frontend
- React 19 + Vite
- React Router
- Redux Toolkit & React Redux
- TanStack Query (`@tanstack/react-query`)
- Tailwind CSS & Lucide React
- React Toastify

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JWT (`jsonwebtoken`) & `cookie-parser`
- `bcrypt`
- Google ID token verification (`oauth2.googleapis.com/tokeninfo`)

### DevOps
- Docker & Docker Compose (`mongo`, `server`, `client`)

---

## Project Structure

```text
GigFlow/
├── client/
│   ├── public/               # Logo-Black.png, Logo-Gold.png, Logo-White.png, favicon.svg
│   ├── src/
│   │   ├── auth/             # login.jsx, register.jsx
│   │   ├── authContext/      # AuthProvider.jsx
│   │   ├── components/       # Navbar.jsx, Logo.jsx, Reveal.jsx, GoogleSignInButton.jsx
│   │   ├── hooks/            # useGigFlowQueries.js (TanStack Query hooks)
│   │   ├── pages/            # LandingPage.jsx, homepage.jsx, gig.jsx, bid.jsx, MyGigs.jsx, MyBids.jsx, assigngig.jsx
│   │   ├── store/            # store.js, authSlice.js (Redux Toolkit)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   └── .env.example
├── server/
│   ├── config/               # db.js
│   ├── controllers/          # auth.controller.js, gig.controller.js, bid.controller.js, review.controller.js
│   ├── middleware/           # auth.middleware.js
│   ├── models/               # user.model.js, gigs.model.js, bids.modal.js, review.model.js
│   ├── routes/               # auth.routes.js, gig.routes.js, bid.routes.js, review.routes.js
│   ├── index.js
│   ├── Dockerfile
│   └── .env.example
└── docker-compose.yml
```

---

## Installation and Setup

### Option 1: Docker Compose (Recommended)
```bash
git clone https://github.com/nameispuneeth/GigFlow.git
cd GigFlow
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- MongoDB: `localhost:27017`

### Option 2: Manual Local Setup

#### 1. Backend
```bash
cd server
cp .env.example .env
npm install
node index.js
```

#### 2. Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

---

## Environment Variables

### Backend (`server/.env`)
- `PORT` (default `8000`)
- `NODE_ENV` (`development` or `production`)
- `mongodbURI` (e.g. `mongodb://localhost:27017/gigflow`)
- `secretCode` (JWT signing secret)
- `GOOGLE_CLIENT_ID` (Google OAuth 2.0 Client ID)

### Frontend (`client/.env`)
- `VITE_APP_API_BACKEND_URL` (e.g. `http://localhost:8000`)
- `VITE_GOOGLE_CLIENT_ID` (same Google OAuth 2.0 Client ID)

---

## API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login with email & password
- `POST /api/auth/google` — Sign in with Google ID token
- `GET /api/getuserdet` — Get current authenticated user
- `GET /api/logout` — Clear session cookie

### Gigs
- `POST /api/gigs` — Create a gig (title, description, budget, category, skills)
- `GET /api/gigs` — List open gigs with optional `category`, `skill`, `search`, `minBudget` filters
- `GET /api/getusergigs` — List gigs posted by the current user
- `PATCH /api/gigs/:id/submit` — Submit deliverable URL & notes (`in_progress` → `submitted`)
- `PATCH /api/gigs/:id/complete` — Approve deliverable & complete gig (`submitted` → `completed`)

### Bids
- `POST /api/bids` — Place a bid on an open gig
- `GET /api/getuserbids` — List bids placed by the current user
- `GET /api/bids/:id` — List bids for a gig owned by the current user (enriched with bidder ratings)
- `PATCH /api/bids/:id/offer` — Send offer to a bidder (`open` → `offered`)
- `PATCH /api/bids/:id/respond` — Accept or decline an offer (`accept` / `decline`)

### Reviews
- `POST /api/reviews` — Submit a post-completion review (`client` or `freelancer` rating)

---

## Application Workflow

1. User registers/logs in (email/password or Google OAuth)
2. Client posts a scoped gig with category, skill tags, and budget
3. Freelancers filter open gigs and submit bids
4. Gig owner compares bids alongside each freelancer's split rating and sends an offer
5. Freelancer accepts (other bids auto-reject, gig becomes `in_progress`) or declines (gig reopens to `open`)
6. Freelancer submits deliverable URL (`submitted`)
7. Client approves deliverable (`completed`) and both parties exchange split-reputation reviews

---

## Author

Puneeth Kumar  
GitHub: https://github.com/nameispuneeth  
LinkedIn: https://www.linkedin.com/in/puneeth0121/
