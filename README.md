# Chrono — Calendar Management Web App

A full-stack single-day Calendar Management Web App built with **React (Vite, JavaScript, plain CSS3)** and **FastAPI (SQLAlchemy 2.x, Pydantic v2, SQLite)**.

## Features

- **Views**: Month (up to 3 events/day + `+N more` opening Day view; colored dots on mobile), Week, and Day (24-hour time grid, side-by-side overlap layout, auto-scroll to current time or 8 AM).
- **CRUD**: Click any empty date or time slot to create an event with prefilled date/time; click any event to view details, edit, or delete (with confirmation).
- **Search & Filters**: Debounced global title search with jump-to-event dropdown; fixed-color category filters applied to the calendar and side panels.
- **Reminders**: Checks every 30 seconds independently of active filters/date range (including tomorrow's events for 1-day reminders). Shows in-app toasts and optional Web Notifications (permission requested only on click). Deduplicated via `localStorage`.
- **Responsive & Accessible**: 3-column desktop (`>=1200px`), right-panel drawer on tablet, sidebar drawer + colored dots + horizontally scrollable week view on mobile (`<768px`). Light/dark theme respecting system preference first. Modals close on `Esc` and trap focus.

## Setup & Run

### Backend (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Backend (macOS / Linux)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Run Backend Tests
```bash
cd backend
pytest -v
```

### Frontend (Windows / macOS / Linux)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Build for production:
```bash
cd frontend
npm run build
```

## API Reference (prefix `/api`)

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/events` | Create an event (`201 Created`) |
| `GET` | `/api/events?start=&end=&q=&category=` | List events with combinable filters |
| `GET` | `/api/events/date/{date}` | Events on a specific `YYYY-MM-DD` date |
| `GET` | `/api/events/search?q=` | Case-insensitive title search |
| `GET` | `/api/events/category/{category}` | Events in a specific category |
| `GET` | `/api/events/upcoming?from_date=&from_time=&limit=` | Upcoming events not yet started |
| `GET` | `/api/events/{id}` | Get single event (`404` if missing) |
| `PUT` | `/api/events/{id}` | Update event (`404` if missing) |
| `DELETE` | `/api/events/{id}` | Delete event (`204 No Content`) |

## Known Limitations

- Single-day events only (no recurrence or multi-day events in v1).
- No user authentication; designed as a local single-workspace app.
- Browser reminders fire only while the app tab is open.
