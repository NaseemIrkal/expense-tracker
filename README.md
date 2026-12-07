# 💸 Expense Tracker

A full-stack MERN expense tracker. Users sign up, log in, and record income and expenses, then see where their money goes through category and monthly breakdowns.

**Live demo:** https://expense-tracker-black-ten-15.vercel.app
**API:** https://expense-tracker-tq2z.onrender.com

## Features

- JWT authentication (register, login, persistent session) with bcrypt-hashed passwords
- Add, edit and delete income and expense entries
- Filter by category, type, date range, and title search
- Dashboard: total income, total expenses, balance
- Spending by category and last-6-months charts (aggregation pipelines in MongoDB)
- Every record is scoped to the logged-in user, so users can only see and change their own data
- Responsive layout

## Tech stack

| Layer    | Tech                                      |
| -------- | ----------------------------------------- |
| Frontend | React 18, Vite, plain CSS                 |
| Backend  | Node.js, Express                          |
| Database | MongoDB (Mongoose), MongoDB Atlas         |
| Auth     | JSON Web Tokens, bcryptjs                 |
| Hosting  | Vercel (client), Render (server), Atlas   |

## Project structure

```
expense-tracker/
├── client/                 # React app (Vite)
│   └── src/
│       ├── api.js          # fetch wrapper + API calls
│       ├── App.jsx
│       └── components/     # AuthForm, ExpenseForm, ExpenseList, Summary
└── server/                 # Express API
    ├── index.js
    ├── models/             # User, Expense
    ├── middleware/auth.js  # JWT verification
    └── routes/             # auth.js, expenses.js
```

## API

| Method | Endpoint                | Description                                  | Auth |
| ------ | ----------------------- | -------------------------------------------- | ---- |
| POST   | `/api/auth/register`    | Create account, returns token                | No   |
| POST   | `/api/auth/login`       | Log in, returns token                        | No   |
| GET    | `/api/auth/me`          | Current user                                 | Yes  |
| GET    | `/api/expenses`         | List (query: category, type, from, to, search) | Yes |
| GET    | `/api/expenses/summary` | Totals, category breakdown, monthly totals   | Yes  |
| POST   | `/api/expenses`         | Create entry                                 | Yes  |
| PUT    | `/api/expenses/:id`     | Update entry                                 | Yes  |
| DELETE | `/api/expenses/:id`     | Delete entry                                 | Yes  |

## Run locally

Prerequisites: Node.js 18+, and a MongoDB connection string (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or local MongoDB).

```bash
git clone https://github.com/NaseemIrkal/expense-tracker.git
cd expense-tracker
```

**Backend**

```bash
cd server
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run dev
```

**Frontend** (new terminal)

```bash
cd client
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm run dev
```

Open http://localhost:5173.

## Environment variables

**server/.env**

| Variable     | Purpose                                              |
| ------------ | ---------------------------------------------------- |
| `PORT`       | Server port (default 5000)                           |
| `MONGO_URI`  | MongoDB connection string                            |
| `JWT_SECRET` | Long random string used to sign tokens               |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma-separated |

**client/.env**

| Variable       | Purpose                       |
| -------------- | ----------------------------- |
| `VITE_API_URL` | Base URL of the API, ending in `/api` |

## Deployment

1. **Database:** create a free cluster on MongoDB Atlas, add a database user, and under Network Access allow `0.0.0.0/0` (needed for Render's changing IPs). Copy the connection string.
2. **Backend (Render):** New → Web Service → connect this repo.
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (set after the frontend is deployed)
3. **Frontend (Vercel):** Import the repo.
   - Root directory: `client`
   - Framework preset: Vite
   - Env var: `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Go back to Render and set `CLIENT_URL` to your Vercel URL, then redeploy.

Note: Render's free tier sleeps after inactivity, so the first request can take 30-60 seconds.

## Possible improvements

- Budget limits per category with alerts
- CSV export
- Recurring transactions
- Password reset by email
- Tests (Jest + Supertest for the API)

## Author

Naseem — [GitHub](https://github.com/NaseemIrkal)
