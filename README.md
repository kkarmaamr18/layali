# Event Ticketing Platform

Web Development Fall 26 project. A platform where **organizers** create events and sell tickets, and **attendees** browse events and book tickets.

It has two web apps, one for organizers and one for attendees, and both use one shared backend API.

---

## Team and responsibilities

Each member owns their features end to end (React page and API), so everyone can explain their own code in the discussion.

| Member | Area | Features |
|---|---|---|
| **Karma** | Accounts and events | Register/login for both apps (JWT, roles); create, edit and cancel events; image upload; ticket types; deployment |
| **Mustafa** | Browsing and booking | Events page, search, filter by category and date; booking with the capacity rule; simulated checkout; view and cancel bookings; organizer's attendee list |
| **Ziad** | After booking | Check-in (mark ticket used) and QR codes; flagging (both directions); ratings; comments; AI comment summary |

**Shared:** database schema, the API documentation (each member documents their own endpoints in Swagger), and the UI theme.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React (Vite) and MUI (Material UI) |
| Backend | Node.js and Express |
| Database | MongoDB Atlas and Mongoose |
| Auth | JWT and bcryptjs |
| API docs | Swagger (swagger-ui-express) and Postman |
| AI summary | Google Gemini (called from the backend) |
| QR (bonus) | `qrcode.react` (generate), `html5-qrcode` (scan) |

---

## Project structure

```
ticketing-project/
├── backend/
│   ├── models/          # Mongoose schemas (User, Event, TicketType, Booking, ...)
│   ├── routes/          # Express routers (auth.js, events.js, bookings.js, ...)
│   ├── controllers/     # Logic for each route
│   ├── middleware/      # auth.js: verifies JWT and checks role
│   ├── .env             # NOT committed
│   └── server.js
├── organizer-app/       # React app for organizers
├── attendee-app/        # React app for attendees
├── docs/
│   └── database-schema.drawio
└── README.md
```

---

## Getting started

### 1. Clone and install

```bash
git clone <repo-url>
cd ticketing-project

cd backend && npm install && cd ..
cd organizer-app && npm install && cd ..
cd attendee-app && npm install && cd ..
```

### 2. Environment variables

Create `backend/.env` (ask a teammate for the real values; **never commit this file**):

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ticketing
JWT_SECRET=<any-long-random-string>
GEMINI_API_KEY=<free-key-from-aistudio.google.com>
```

**Using a local MongoDB instead of Atlas?** Booking and cancelling use MongoDB **transactions**, which only work on a replica set. Atlas is always one; a local MongoDB must be turned into a one-member replica set once:

1. In `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg` (edit as administrator) add:
   ```yaml
   replication:
     replSetName: rs0
   ```
2. Restart MongoDB (PowerShell as administrator: `Restart-Service MongoDB`).
3. `cd backend && node scripts/init-replica-set.js`

`MONGO_URI=mongodb://127.0.0.1:27017/ticketing` keeps working after this.

### 3. Run

Start the organizer app before the attendee app, so each one gets the port shown here.

```bash
# terminal 1
cd backend && npm run dev          # http://localhost:5000

# terminal 2
cd organizer-app && npm run dev    # http://localhost:5173

# terminal 3
cd attendee-app && npm run dev     # http://localhost:5174
```

### 4. Demo data

```bash
cd backend
node scripts/seed-demo.js            # demo accounts and 3 upcoming events
node scripts/seed-after-booking.js   # a past event with a no-show, comments and ratings
```

Log in with `organizer@tickets.test` or `attendee@tickets.test`, password `demo1234`.

---

## Database schema

The full diagram is in [`docs/database-schema.drawio`](docs/database-schema.drawio). Open it at [app.diagrams.net](https://app.diagrams.net).

![Database schema](docs/database-schema.png)

| Collection | Fields |
|---|---|
| **User** | name, email (unique), password (hashed), role (`organizer` / `attendee`), flagCount |
| **Event** | organizer → User, title, description, category, date, venue, imageUrl, status (`active` / `cancelled`) |
| **TicketType** | event → Event, name, price, quantity, remaining |
| **Booking** | attendee → User, event → Event, ticketType → TicketType, qty, totalPrice, status (`booked` / `cancelled`), tickets: [{ code (unique), used }] |
| **Comment** | event → Event, user → User, text |
| **Rating** | event → Event, user → User, stars (1-5). Unique on (event, user) |
| **Flag** | from → User, against → User, event → Event, reason. Unique on (from, against, event) |
| **Image** | data (the uploaded file's bytes), contentType. An event's imageUrl points to it as `/api/images/:id` |

All models use `timestamps: true` (adds `createdAt` / `updatedAt`).

### Capacity rule (no overbooking)

Booking reduces `remaining` in **one atomic query**, so two attendees can never both get the last ticket:

```js
const reserved = await TicketType.findOneAndUpdate(
  { _id: ticketTypeId, remaining: { $gte: qty } }, // only if enough are left
  { $inc: { remaining: -qty } },                    // subtract in the same step
  { session }
);
if (!reserved) return null; // -> 409 "Not enough tickets left"
```

That update and the creation of the booking run in **one transaction**, so a crash between the two steps can't take seats without a booking. Cancelling marks the booking `cancelled` and adds the tickets back (`$inc: { remaining: +qty }`) in one transaction as well.

Proof: `node scripts/race-test.js` (with the backend running) sends 30 bookings for the last 5 tickets at the same time. Expected: `Booked (201): 5`, `Refused (409): 25`, `Remaining: 0`.

---

## API endpoints

All routes are prefixed with `/api`. 🔒 = requires login. (O) = organizer only, (A) = attendee only.

### Auth and events (Karma)

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create an account (with role) |
| POST | `/auth/login` | Log in, returns JWT |
| GET | `/auth/me` 🔒 | Current user |
| POST | `/events` 🔒 (O) | Create event |
| PUT | `/events/:id` 🔒 (O) | Edit own event |
| PATCH | `/events/:id/cancel` 🔒 (O) | Cancel own event |
| GET | `/events/mine` 🔒 (O) | Organizer's own events |
| POST | `/events/:id/ticket-types` 🔒 (O) | Add ticket type |
| PUT | `/ticket-types/:id` 🔒 (O) | Edit ticket type |
| POST | `/upload` 🔒 (O) | Upload an event image (saved in MongoDB), returns its URL |
| GET | `/images/:id` | Show an uploaded image |

### Browsing and booking (Mustafa)

| Method | Route | Description |
|---|---|---|
| GET | `/events?search=&category=&from=&to=` | List, search and filter events |
| GET | `/events/:id` | Event details with ticket types |
| POST | `/bookings` 🔒 (A) | Book tickets (capacity rule) |
| GET | `/bookings/mine` 🔒 (A) | My bookings |
| PATCH | `/bookings/:id/cancel` 🔒 (A) | Cancel a booking |
| GET | `/events/:id/bookings` 🔒 (O) | Bookings and attendee list of an event |

### After booking (Ziad)

| Method | Route | Description |
|---|---|---|
| PATCH | `/tickets/:code/check-in` 🔒 (O) | Mark ticket as used (also used by QR scan) |
| POST | `/flags` 🔒 | Flag a user (attendee → organizer, organizer → attendee) |
| GET | `/events/:id/comments` | List comments |
| POST | `/events/:id/comments` 🔒 (A) | Add comment |
| GET | `/events/:id/ratings` | Average rating and number of ratings |
| GET | `/events/:id/ratings/mine` 🔒 (A) | My own rating |
| POST | `/events/:id/ratings` 🔒 (A) | Rate event (once per user) |
| GET | `/events/:id/summary` | AI summary of the event's comments |

Full documentation: Swagger UI at `http://localhost:5000/api-docs`.

---

## Deployment

Everything runs on **Railway**: one project with 4 services, all from this repo. Each service has its own Root Directory and its own domain (Settings → Networking → Generate Domain). Every push to `main` redeploys.

| Service | Root Directory | Variables | Live address |
|---|---|---|---|
| Backend | `backend` | `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY` (Railway sets `PORT`) | https://layali-production-3eb8b2d1.up.railway.app/api-docs |
| Organizer app | `organizer-app` | `VITE_API_URL=https://<backend>/api` | https://organizer-production-02bf691f.up.railway.app |
| Attendee app | `attendee-app` | `VITE_API_URL=https://<backend>/api` | https://attendee-production-9fc0834d.up.railway.app |
| Start page | `start` | none | the one link to share: visitors choose the attendee or organizer app |

`VITE_API_URL` is read when the app is **built**, so after changing it, redeploy the app.
In MongoDB Atlas, Network Access must allow `0.0.0.0/0`, because Railway's addresses change.
Uploaded images are saved in MongoDB (`Image` model), so they survive restarts and redeploys.

---|---|---|
| `backend` | Render (Web Service) | Root directory `backend`, build `npm install`, start `npm start`, environment variables `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY` |
| `organizer-app` | Vercel | Root directory `organizer-app`, environment variable `VITE_API_URL=https://<backend>/api` |
| `attendee-app` | Vercel | Root directory `attendee-app`, environment variable `VITE_API_URL=https://<backend>/api` |
| `start` | Vercel | Root directory `start`, no build. The one link to share: visitors choose the attendee or organizer app. Put the two app links in `start/index.html` |

In MongoDB Atlas, Network Access must allow the backend's IP addresses.
Uploaded images are saved in MongoDB (`Image` model), so they survive restarts. Render's free plan sleeps after 15 minutes without visitors, so the first request after that takes about a minute.

---

## UI theme

Both apps share one look: nights out in Cairo. Keep `theme.js` identical in both apps.

| Part | Value |
|---|---|
| Dark blue | `#0F1F28` (header, footer, text) |
| Hibiscus red | `#A82447` (main buttons, links) |
| Marigold | `#F0A93B` ("Book now", accents) |
| Teal | `#1F5C63` ("How it works" section) |
| Fonts | Bodoni Moda for headings, Jost for text (Google Fonts) |

The pictures are SVG files in each app's `public` folder: `hero.svg`, and `posters/<category>.svg`, which an event gets when the organizer doesn't upload an image.

---

## Git workflow

1. Never push directly to `main`.
2. Create a branch for your feature: `git checkout -b feature/booking`
3. Commit often with clear messages: `git commit -m "Add booking capacity check"`
4. Push and open a **Pull Request**; another teammate reviews and merges.
5. Before starting new work: `git checkout main && git pull`

Branch names: `feature/<name>`, `fix/<name>`.

---

## Plan

| Week | Work |
|---|---|
| Week 1 | Schema, repo setup, auth (Karma); pages with fake data (Mustafa, Ziad) |
| Weeks 2-3 | Each member builds their features (frontend and backend) |
| Week 4 | Integration: connect all pages to the real API, test together |
| Week 5 | QR bonus, AI summary polish, deployment, Swagger docs |
| Week 6 | Final testing, rehearse the discussion |

---

## Bonus features

- [x] QR-code check-in (5%)
- [x] Deployment (5%)
