# Pull Request Dashboard Backend

Node.js backend service for managing Pull Request dashboards. Provides OTP based authentication, JWT protected APIs for viewing raised/review PRs, and GitHub webhook ingestion for synchronising PR metadata.

## Tech Stack
- Node.js (Express)
- MongoDB Atlas (Mongoose)
- JSON Web Tokens
- OTP email simulation via console logs

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Update `.env` with your MongoDB Atlas URI and JWT secret.
4. Run the development server:
   ```bash
   npm run dev
   ```

The API will start on `http://localhost:5000` by default.

## Available Scripts
- `npm run dev` – start the server with nodemon for hot reloads.
- `npm start` – run the server in production mode.

## API Overview

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/auth/login` | POST | ❌ | Initiate OTP login |
| `/api/auth/verify` | POST | ❌ | Verify OTP and retrieve JWT |
| `/api/webhook/github` | POST | ❌ | GitHub webhook ingestion |
| `/api/dashboard/my-raised` | GET | ✅ | PRs created by the logged-in user |
| `/api/dashboard/my-reviews` | GET | ✅ | PRs assigned to the logged-in reviewer |
| `/api/dashboard` | GET | ✅ | Filter PRs across authors/reviewers |

## Health Check
`GET /health` returns a simple status payload for monitoring.

## Folder Structure
```
src/
 ├── config/
 ├── controllers/
 ├── middleware/
 ├── models/
 ├── routes/
 ├── utils/
 └── server.js
```
