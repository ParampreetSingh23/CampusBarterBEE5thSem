# Campus Barter - Backend (Node.js + Express + PostgreSQL)

## What's included
- Node.js + Express backend using `pg` (raw SQL queries)
- JWT authentication (signup/login)
- Item management (CRUD)
- Barter requests (send, accept, reject, list)
- SQL init script to create database & tables

## Quick start

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and set values.

3. Create the database and tables (example using psql):
```bash
psql -U <DB_USER> -h <DB_HOST> -p <DB_PORT> -f sql/init.sql
```

4. Start the server:
```bash
npm run dev
# or
npm start
```

## Notes
- Protected routes require `Authorization: Bearer <token>` header.
- This project uses plain SQL with the `pg` package for clarity and control.
