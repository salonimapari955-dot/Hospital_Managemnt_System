# HMS — Hospital Management System

Separate React + Vite frontend and Node.js + Express backend.

## Project Structure

```
HMS/
├── frontend/          # React + Vite UI (Dashboard, Patients, Appointments, IPD, Emergency Triage)
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── index.html
│   └── .env           # Private, not committed
│
├── backend/           # Node.js + Express API
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── .env           # Private, not committed
│
├── .gitignore
└── README.md
```

Both applications run independently; there is no root `package.json`.

## Environment Variables

Copy the example files and adjust values if needed (the real `.env` files are ignored by Git):

- `frontend/.env.example` → `frontend/.env`
  - `VITE_API_URL=http://localhost:5000/api`
- `backend/.env.example` → `backend/.env`
  - `PORT=5000`
  - `NODE_ENV=development`
  - `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`

Vite also proxies `/api` to `http://localhost:5000` in development.

## Run Backend

```bash
cd backend
npm install
npm run dev
```

The Express API listens on `http://localhost:5000`.

Health check: `GET http://localhost:5000/api/health`
Other endpoints: `/api/patients`, `/api/appointments`

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

The UI opens at `http://localhost:5173`.

Production build:

```bash
cd frontend
npm run build
```

## Notes

- Start the backend before or alongside the frontend; the frontend logs a warning in the browser console if the API is temporarily unreachable and continues to work with its local sample data.
- Do not commit `.env` files. Both root and per-folder `.gitignore` files exclude them while allowing `.env.example`.
