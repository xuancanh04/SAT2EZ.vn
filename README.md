# SAT2EZ - Workspace

This project is a monorepo setup consisting of a React frontend and an Express/Prisma backend.

## Project Structure

- `frontend/`: React + TypeScript + Vite + Tailwind CSS
- `backend/`: Node.js + Express + Prisma + TypeScript

## Quick Start

### 1. Install Dependencies
Run this command at the root directory to install dependencies for the root orchestrator, frontend, and backend:
```bash
npm run install:all
```

### 2. Environment Configuration
Make sure to configure `.env` files for both frontend and backend:
- Create `frontend/.env` based on `frontend/.env.example`.
- Create `backend/.env` based on `backend/.env.example`.

### 3. Database Migration (Prisma)
To initialize/run your database, you can run database helper scripts from the root:
```bash
# Push database schema (Prisma dev.db SQLite by default)
npm run db:push

# Or run migrations
npm run db:migrate

# Seed database with initial data
npm run db:seed
```

### 4. Run Development Servers
To start both the frontend and backend servers concurrently, run:
```bash
npm run dev
```

### Alternatively, run them individually:
```bash
# Run only frontend
npm run dev:frontend

# Run only backend
npm run dev:backend
```

## Production Build

To build the projects:
```bash
# Build frontend
npm run build:frontend

# Build backend
npm run build:backend
```
