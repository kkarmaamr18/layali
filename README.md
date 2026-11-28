# Event Ticketing Platform

Web Development Fall 26 project. A platform where **organizers** create events and sell tickets, and **attendees** browse events and book tickets.

It has two web apps, one for organizers and one for attendees, and both use one shared backend API.

---

## Team and responsibilities

Each member owns their features end to end (React page and API), so everyone can explain their own code in the discussion.

| Member | Area | Features |
|---|---|---|
| **Person 1** | Accounts and events | Register/login for both apps (JWT, roles); create, edit and cancel events; image upload; ticket types; deployment |
| **Person 2** | Browsing and booking | Events page, search, filter by category and date; booking with the capacity rule; simulated checkout; view and cancel bookings; organizer's attendee list |
| **Person 3** | After booking | Check-in (mark ticket used) and QR codes; flagging (both directions); ratings; comments; AI comment summary |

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
| QR (bonus) | `qrcode` (generate), `html5-qrcode` (scan) |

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

### 3. Run

```bash
# terminal 1
cd backend && npm run dev          # http://localhost:5000

# terminal 2
cd organizer-app && npm run dev    # http://localhost:5173

# terminal 3
cd attendee-app && npm run dev     # http://localhost:5174
```

---

## Database schema

The full diagram is in [`docs/database-schema.drawio`](docs/database-schema.drawio). Open it at [app.diagrams.net](https://app.diagrams.net).

| Collection | Fields |
|---|---|
| **User** | name, email (unique), password (hashed), role (`organizer` / `attendee`), flagCount |
| **Event** | organizer → User, title, description, category, date, venue, imageUrl, status (`active` / `cancelled`) |
| **TicketType** | event → Event, name, price, quantity, remaining |
| **Booking** | attendee → User, event → Event, ticketType → TicketType, qty, status (`booked` / `cancelled`), tickets: [{ code (unique), used }] |
| **Comment** | event → Event, user → User, text |
| **Rating** | event → Event, user → User, stars (1-5). Unique on (event, user) |
| **Flag** | from → User, against → User, event → Event, reason |

All models use `timestamps: true` (adds `createdAt` / `updatedAt`).

### Capacity rule (no overbooking)

Booking reduces `remaining` in **one atomic query**, so two attendees can never both get the last ticket:

```js
const updated = await TicketType.findOneAndUpdate(
  { _id: ticketTypeId, remaining: { $gte: qty } }, // only if enough are left
  { $inc: { remaining: -qty } },                    // subtract in the same step
  { new: true }
);
if (!updated) return res.status(409).json({ message: "Not enough tickets left" });
```

Cancelling a booking adds the tickets back with `$inc: { remaining: +qty }`.

---

## API endpoints

All routes are prefixed with `/api`. 🔒 = requires login. (O) = organizer only, (A) = attendee only.

### Auth and events (Person 1)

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

### Browsing and booking (Person 2)

| Method | Route | Description |
|---|---|---|
| GET | `/events?search=&category=&from=&to=` | List, search and filter events |
| GET | `/events/:id` | Event details with ticket types |
| POST | `/bookings` 🔒 (A) | Book tickets (capacity rule) |
| GET | `/bookings/mine` 🔒 (A) | My bookings |
| PATCH | `/bookings/:id/cancel` 🔒 (A) | Cancel a booking |
| GET | `/events/:id/bookings` 🔒 (O) | Bookings and attendee list of an event |

### After booking (Person 3)

| Method | Route | Description |
|---|---|---|
| PATCH | `/tickets/:code/check-in` 🔒 (O) | Mark ticket as used (also used by QR scan) |
| POST | `/flags` 🔒 | Flag a user (attendee → organizer, organizer → attendee) |
| GET | `/events/:id/comments` | List comments |
| POST | `/events/:id/comments` 🔒 (A) | Add comment |
| POST | `/events/:id/ratings` 🔒 (A) | Rate event (once per user) |
| GET | `/events/:id/summary` | AI summary of the event's comments |

Full documentation: Swagger UI at `http://localhost:5000/api-docs`.

---

## UI theme

Both apps use the same MUI theme so they look like one product. Keep `theme.js` identical in both apps:

```js
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary:   { main: "#5B4FE9" }, // indigo-purple
    secondary: { main: "#FF7A59" }, // warm orange, for "Book now" buttons
  },
  shape: { borderRadius: 10 },
});

export default theme;
```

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
| Week 1 | Schema, repo setup, auth (P1); pages with fake data (P2, P3) |
| Weeks 2-3 | Each member builds their features (frontend and backend) |
| Week 4 | Integration: connect all pages to the real API, test together |
| Week 5 | QR bonus, AI summary polish, deployment, Swagger docs |
| Week 6 | Final testing, rehearse the discussion |

---

## Bonus features

- [ ] QR-code check-in (5%)
- [ ] Deployment (5%)
