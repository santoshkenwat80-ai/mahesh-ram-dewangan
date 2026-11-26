# Maheshram Dewangan & Bros. — Pure MERN Stack (React + Node.js + Express + MongoDB)

Complete 100% Pure JavaScript MERN Stack e-commerce website — no TypeScript required.

## Tech Stack
- **M** — MongoDB + Mongoose ODM (`server/server/models/`)
- **E** — Express.js REST API (`server/server/routes/`)
- **R** — React 19 + Vite + Tailwind CSS + D3.js (`client/src/`)
- **N** — Node.js Native ESM (`server/server.js`)

## Folder Structure
- `server/` — Pure Node.js + Express + MongoDB backend (Port 5000)
- `client/` — Pure React JSX + Vite frontend (Port 5173)

## How to Run in VS Code

### Terminal 1: Start Backend (Express + MongoDB)
```bash
cd server
npm install
# Optional: Add your MONGO_URI in server/.env (auto-seeds MongoDB on first connect)
npm run dev
```

### Terminal 2: Start Frontend (React + Vite)
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
