# HabitFlow - Habit Tracking Application

Full‑stack habit tracking app built with **React (Vite + TypeScript)** on the frontend and **FastAPI + SQLAlchemy + MySQL** on the backend.  
The project can run locally with XAMPP/MySQL or fully containerized with Docker.

---

## 🚀 Quick Start with Docker

This is the easiest way to run the whole system (database + backend + frontend):

```bash
# From the project root

# Start all services (MySQL, FastAPI API, React frontend)
docker-compose up -d

# (Optional) initialize/seed the database from schema
docker-compose exec api python init_db.py

# Access the app
# Frontend:     http://localhost:8080
# Backend API:  http://localhost:8000
# API Docs:     http://localhost:8000/docs
```

To stop everything:

```bash
docker-compose down
```

---

## 📁 Project Structure

```text
habitify/
├── frontend/              # React + TypeScript frontend (Vite)
│   ├── components/        # React components (Sidebar, MainContent, Modals, etc.)
│   ├── Dockerfile         # Production build
│   ├── Dockerfile.dev     # Dev server with hot reload
│   └── ...
├── backend/               # FastAPI + SQLAlchemy backend
│   ├── main.py            # API entrypoint
│   ├── database.py        # SQLAlchemy models & DB session
│   ├── mysql_schema.sql   # MySQL schema (used by Docker + manual setup)
│   ├── Dockerfile         # Backend container
│   └── ...
├── docker-compose.yml     # Orchestrates MySQL + API + Frontend
└── README.md              # This file
```

---

## 🛠️ Tech Stack (Updated)

### Frontend
- **React 18/19** with TypeScript
- **Vite** for fast dev/build
- **Tailwind CSS** (via CDN for now)
- **Lucide React** icons
- Local state with React hooks (`useState`, `useEffect`, `useMemo`)

### Backend
- **FastAPI** for REST API
- **SQLAlchemy** ORM
- **MySQL 8** (or MariaDB) as the database
- **Pydantic** for request/response schemas
- JWT authentication for login/signup

### Infrastructure
- **Docker & Docker Compose** (MySQL + API + Frontend)
- Works also with **XAMPP** MySQL for local non‑Docker setup

---

## 📚 Related Docs

- `backend/README.md` – detailed backend & MySQL setup
- `backend/mysql_schema.sql` – DB schema used by both Docker and local setups
- `docker-compose.yml` – Docker services definition

*(Old PostgreSQL‑specific docs have been removed; the app now uses MySQL.)*

---

## 🎯 Main Features (Current System)

**Authentication & Profile**
- Sign Up / Login using email & password (JWT based).
- User profile with **First Name**, **Last Name**, and **User Type**.
- Profile editable via **Settings → Profile**, values saved in backend and shown in sidebar.

**Habits & Tracking**
- Create, edit, delete habits (good/bad) with:
  - Goal (value + unit + frequency)
  - Repeat rules (Daily/Weekly/Monthly, Weekdays/Weekends)
  - Time of Day slots
  - Area/category
  - Optional Fitbit/Strava integrations (stub UI)
- Grid & List views for daily tracking.
- Progress and streak calculation based on schedule and logs.

**Habit Logs & Mood Logs**
- Daily habit logs: `completed`, `skipped`, `failed`.
- Mood logging with emoji and notes.
- Validation to prevent logging on future dates or non‑scheduled days.

**Areas & Time of Day**
- Custom **Areas** (e.g. Health, Work, Personal).
- Per‑area icon picker with many icon options (stored locally so icons persist).
- Configurable **Time of Day** slots in Settings:
  - Start/End time using `type="time"` inputs.
  - Icon picker (same style panel as Areas) for each slot.

**Settings**
- Dark/Light theme (applied globally to body).
- First day of week, language, and journal name.
- **Off Mode**: schedule off days where notifications are disabled.

**UX Enhancements**
- Global toast notification system (replaces `alert()`).
- Hidden scrollbars (clean UI) but scrolling still works.
- Clean login/signup forms (black text on white fields, show/hide password).

---

## 🌐 Core API Endpoints (Summary)

Backend is served under `/api` (configured via `API_BASE` in frontend):

- `POST /api/auth/signup` – create user + return token
- `POST /api/auth/login` – login + return token
- `GET  /api/auth/me` – current user info
- `PUT  /api/auth/me` – update profile (first/last name, userType)

**Habits**
- `GET    /api/habits`
- `POST   /api/habits`
- `PUT    /api/habits/{id}`
- `DELETE /api/habits/{id}`

**Habit Logs**
- `GET  /api/habit-logs`
- `POST /api/habit-logs`

**Mood Logs**
- `GET  /api/mood-logs`
- `POST /api/mood-logs`

**Settings & Areas**
- `GET  /api/settings`
- `PUT  /api/settings`
- `GET  /api/areas`
- `POST /api/areas`

Full interactive docs: `http://localhost:8000/docs`.

---

## 📝 Environment Variables

### Backend (`backend/.env`)

Example (Docker default):

```env
DATABASE_URL=mysql+pymysql://root:root@db:3306/habitify
```

For local XAMPP (no password):

```env
DATABASE_URL=mysql+pymysql://root:@localhost:3306/habitify
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000/api
```

---

## 🐳 Docker Services

- **db** – MySQL 8 database (`3306`)
- **api** – FastAPI backend (`8000`)
- **frontend** – Nginx production server (`8080`)

All services share the `habitify-network` Docker network.

---

## 🚨 Troubleshooting (MySQL)

- If ports 8080, 8000, or 3306 are in use, edit `docker-compose.yml`.
- Check DB health:

```bash
docker-compose logs db
```

- Check API:

```bash
curl http://localhost:8000/
docker-compose logs api
```

---

## 📄 License & Contributing

This project is open source and available for personal / educational use.  
Contributions are welcome via Pull Requests.

