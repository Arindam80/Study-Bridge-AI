# StudyBridge AI — Secure AI-Powered Study Assistant (MERN)

StudyBridge AI is a full‑stack web app that helps students learn faster using AI: explain topics, translate content to local languages, generate exam answers, answer follow‑up doubts, and process images/PDFs (OCR + parsing) — all behind secure authentication with OTP email verification.

This README is written to be **interview-ready**: it explains *what the project does*, *how it’s implemented*, and *why certain design/security decisions were made*.

---

## 1) What you can demo (features)

- **Authentication**: signup → email OTP verification → login → logout
- **AI tools** (protected): explain / translate / generate exam answer / ask doubt
- **File processing** (protected): upload image (OCR) or PDF (text extraction + chunking)
- **Chat history** (protected): list chats, view details, delete one, clear all
- **Audio playback** in the UI (browser TTS)
- **Rate limiting** and **account lockout** for brute-force protection

---

## 2) Tech stack

**Frontend**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios (cookie-based auth via `withCredentials`)

**Backend**
- Node.js 18+
- Express
- MongoDB + Mongoose
- JWT in **HTTP-only cookies**
- Nodemailer for OTP + welcome emails
- Multer for file uploads
- `tesseract.js` for OCR, `pdf-parse` for PDF text extraction
- Security middleware: Helmet, CORS, `express-mongo-sanitize`, HPP, rate limiting

**AI provider**
- Primary: **Google Gemini** via REST (`generativelanguage.googleapis.com`)
- Optional: **OpenRouter** fallback (if configured)
- Automatic **demo mode** if no valid API key is present

---

## 3) Architecture (high level)

```
React (Vite)  →  Express API  →  MongoDB
    |                |
    |                ├─ Email (SMTP via Nodemailer)
    |                └─ AI Provider (Gemini / OpenRouter / Demo)
    |
    └─ Browser TTS (AudioPlayer)
```

Key idea: the frontend is a pure client; the backend is the “security boundary” that owns auth, AI calls, file processing, and persistence.

---

## 4) Repository layout

- backend/ — Express API, MongoDB models, security middleware
- frontend/ — React UI (auth pages, dashboard, chat history)

---

## 5) Backend deep dive (implementation)

### 5.1 Request lifecycle & middleware order

Entry point is backend/server.js. The server applies middleware in this order:

1. **Helmet** for secure headers + CSP baseline
2. **CORS** with `credentials: true` to allow cookies cross-origin from the frontend
3. **Body parsing** (`express.json`, `express.urlencoded`)
4. **cookie-parser** for reading the JWT cookie
5. **NoSQL injection sanitization** via `express-mongo-sanitize`
6. **HPP** to prevent HTTP parameter pollution
7. **compression** for response size reduction
8. **morgan** logging (dev vs prod format)
9. **global rate limiter** to cap abuse

Then it mounts feature routes:

- `/api/auth` → signup/login/otp
- `/api/ai` → AI actions + file uploads
- `/api/history` → persisted chat history

### 5.2 Authentication model (JWT + httpOnly cookie)

On successful login (or OTP verification), the backend issues a JWT and sets it as a cookie:

- Cookie is **httpOnly** (not readable by JS) → reduces XSS token theft
- Cookie is **sameSite: strict** → reduces CSRF risk in modern browsers
- Cookie is **secure in production** (HTTPS only)

Protected endpoints use the `protect` middleware:

- Reads token from `req.cookies.token` (preferred) or `Authorization: Bearer ...`
- Verifies JWT signature and expiry
- Loads the user from MongoDB (excluding password hash)
- Blocks unverified users

### 5.3 Signup + OTP verification flow

**Signup** (`POST /api/auth/signup`)

1. Validate inputs (name/email/password) using express-validator
2. Reject disposable domains (config list)
3. Create user with `isVerified=false`
4. Generate OTP (6 digits), store it hashed in the OTP collection
5. Send OTP email via Nodemailer

**Verify OTP** (`POST /api/auth/verify-otp`)

1. Look up latest non-verified OTP for that email, ensure not expired
2. Compare provided OTP with stored bcrypt hash
3. Increment attempts; block after max attempts
4. Mark user as verified
5. Send welcome email
6. Issue JWT cookie + response

OTP expiry uses a TTL index on `expiresAt` (MongoDB automatically deletes expired OTP documents).

### 5.4 Brute-force protections

There are *two layers*:

- **Rate limiting** (IP-based, and user-based for AI): login/signup/otp/ai/global
- **Account lockout** in User model: failed login increments attempts; after max attempts it sets `lockUntil`

### 5.5 AI service design (Gemini / OpenRouter / Demo)

All AI endpoints call a single internal function (`callAI`) that:

- Picks provider using `AI_PROVIDER` and key availability
- Supports timeouts, output token limits, retry/backoff for retryable failures
- Falls back to **demo mode** when no valid keys exist

Why: one entry point makes it easy to swap models/providers without changing route handlers.

### 5.6 Image OCR pipeline

`POST /api/ai/process-image`:

1. Multer saves file to backend/uploads/
2. OCR runs via `tesseract.js`
3. Extracted text is sent to AI for explanation
4. Uploaded file is deleted after processing
5. Chat is saved to history with metadata (fileName, size, processingTime)

### 5.7 PDF processing pipeline (chunking for large docs)

`POST /api/ai/process-pdf`:

1. Extract text via `pdf-parse`
2. Cap total input size (to keep API calls sane)
3. If input is large:
   - Split into chunks (~12k chars)
   - Summarize each chunk with a faster model
   - Combine summaries into a final study guide
4. Save final output in history + metadata (pages, processingTime)

This keeps latency and token usage predictable for large PDFs.

### 5.8 Chat history persistence

For each AI action, the backend stores:

- `userId`
- `inputText` (capped to 5000 chars)
- `inputType` (text/image/pdf)
- `aiResponse`
- `language` (`en|hi|bn`)
- `actionType` (`explain|translate|generate-answer|doubt`)
- `metadata` (timing/model/file info)

The history endpoints support pagination (`limit`, `skip`) and allow deleting single chats or clearing all.

---

## 6) Frontend deep dive (implementation)

### 6.1 Routing & page protection

Routes are defined in frontend/src/App.jsx.

- Public: `/`, `/signup`, `/verify-otp`, `/login`
- Protected: `/dashboard`, `/history`

Protected pages use `ProtectedRoute`, which checks `AuthContext` state.

### 6.2 Auth state management

`AuthContext` stores a minimal `user` object and persists it to localStorage for fast reloads.

Important detail: the *real session token* is in an HTTP-only cookie, so the frontend can’t read it. Instead, it calls `GET /api/auth/me` to confirm the session.

### 6.3 API client

Axios is configured with:

- `baseURL = VITE_API_URL`
- `withCredentials: true` so cookies are included

On 401 responses it clears localStorage and redirects to `/login`.

### 6.4 Dashboard behavior

- **AIChat**: shows conversation UI; selects action type + language; calls AI endpoints; renders audio playback per AI message
- **FileUpload**: validates file client-side, uploads via `multipart/form-data`, displays extracted text + AI explanation
- **ChatHistory**: fetches history list and allows view/delete/clear

---

## 7) API endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/verify-otp`
- `POST /api/auth/resend-otp`
- `POST /api/auth/login`
- `POST /api/auth/logout` (protected)
- `GET /api/auth/me` (protected)
- `PUT /api/auth/profile` (protected)

### AI (all protected + rate limited)

- `POST /api/ai/explain`
- `POST /api/ai/translate`
- `POST /api/ai/generate-answer`
- `POST /api/ai/ask-doubt`
- `POST /api/ai/process-image` (multipart upload)
- `POST /api/ai/process-pdf` (multipart upload)

### History (all protected)

- `GET /api/history` (pagination)
- `GET /api/history/stats`
- `GET /api/history/:chatId`
- `DELETE /api/history/:chatId`
- `DELETE /api/history`

---

## 8) Environment variables

### Backend (backend/.env)

Required:

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/studybridge
JWT_SECRET=change-me-min-32-chars

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=StudyBridge AI <noreply@studybridge.com>

# AI provider
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
AI_MODEL=gemini-2.5-flash

FRONTEND_URL=http://localhost:5173
```

Optional tuning:

```
AI_TIMEOUT_MS=120000
AI_MAX_OUTPUT_TOKENS=4096
AI_RETRY_COUNT=1
AI_PDF_MAX_CHARS=100000
AI_PDF_CHUNK_THRESHOLD_CHARS=15000
AI_PDF_CHUNK_SIZE_CHARS=12000

# OpenRouter fallback
OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL_FAST=
AI_MODEL_REASONING=
```

### Frontend (frontend/.env)

```
VITE_API_URL=http://localhost:5000
```

---

## 9) How to run locally

### Prereqs

- Node.js 18+
- MongoDB running locally
- Gmail app password (for OTP emails)
- Gemini API key (free tier) — the app also works in **demo mode** without it

### Backend

```
cd backend
npm install
copy .env.example .env
npm run dev
```

### Frontend

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

---

## 11) Deploy on Fly.io (frontend + backend together)

This repo is set up for the recommended Fly deployment style: **one app** where Express serves both the API and the built React frontend on the **same domain**.

Why this matters: authentication uses an **httpOnly cookie** with `sameSite: strict`, which works best when frontend + backend are on the same site.

### 11.1 Prereqs

- A Fly.io account
- A MongoDB Atlas (free M0) connection string (recommended)

### 11.2 Install Fly CLI (Windows PowerShell)

```
iwr https://fly.io/install.ps1 -useb | iex
flyctl auth login
```

### 11.3 Launch the app

From the project root (where `Dockerfile` is):

```
flyctl launch
```

Notes:

- Choose an app name (example: `studybridge-ai-yourname`)
- Fly will create a `fly.toml` for you
- Don’t add Postgres/Redis (you’re using MongoDB)

### 11.4 Set required secrets

Fly expects your server to listen on `8080`, so set `PORT=8080`.

Replace the values below with your real credentials:

Windows PowerShell version:

```
flyctl secrets set `
    NODE_ENV=production `
    PORT=8080 `
    MONGODB_URI="mongodb+srv://..." `
    JWT_SECRET="change-me-min-32-chars" `
    FRONTEND_URL="https://YOUR_APP_NAME.fly.dev" `
    EMAIL_HOST="smtp.gmail.com" `
    EMAIL_PORT="587" `
    EMAIL_USER="your-email@gmail.com" `
    EMAIL_PASSWORD="your-gmail-app-password" `
    EMAIL_FROM="StudyBridge AI <noreply@studybridge.com>" `
    AI_PROVIDER="gemini" `
    GEMINI_API_KEY="AIza..."
```

### 11.5 Deploy

```
flyctl deploy --remote-only
flyctl open
```

### 11.6 Useful commands

```
flyctl status
flyctl logs
flyctl secrets list
```

---

## 12) Deploy on Render (frontend + backend together)

Render is a good **free** option for this project when you want **no payment method**.

This repo already supports a single-service deploy: the root `Dockerfile` builds the Vite frontend and copies it into `backend/public`, then Express serves both the SPA and the API on the **same origin**.

### 12.1 Create a MongoDB Atlas database (free)

- Create a free MongoDB Atlas cluster (M0)
- Create a DB user + allowlist Render egress (or temporarily allow `0.0.0.0/0` for testing)
- Copy the connection string for `MONGODB_URI`

### 12.2 Create the Render web service

1. Render Dashboard → **New** → **Web Service**
2. Connect your GitHub repo
3. For **Environment**, select **Docker**
4. Root directory: project root (same folder as `Dockerfile`)

### 12.3 Set environment variables on Render

Set these in Render → your service → **Environment**:

- `MONGODB_URI` (required)
- `JWT_SECRET` (required; generate a new long random secret)
- `JWT_EXPIRE` = `7d`
- `JWT_COOKIE_EXPIRE` = `7`
- `GEMINI_API_KEY` (optional; required for real Gemini responses)
- `EMAIL_HOST` = `smtp.gmail.com`
- `EMAIL_PORT` = `587`
- `EMAIL_USER` (required for OTP emails)
- `EMAIL_PASSWORD` (required for OTP emails; use a Gmail App Password)
- `EMAIL_FROM`

Email note (important): some hosts may block/slow SMTP. If signup “hangs” or returns `500`, switch to an API-based email provider.

- Option A (SMTP / Gmail): keep the `EMAIL_*` vars above.
- Option B (Recommended on Render): use Resend
    - `EMAIL_PROVIDER` = `resend`
    - `RESEND_API_KEY` = your Resend API key

Notes:

- Render sets `PORT` automatically; the backend reads `process.env.PORT`.
- You do **not** need `VITE_API_URL` on Render for the “together” deploy — the frontend uses same-origin `/api`.

### 12.4 Deploy + verify

- Trigger a deploy (or let auto-deploy run on push)
- Verify backend: `https://<your-service>.onrender.com/health`
- Open the app: `https://<your-service>.onrender.com`

---

## 10) Interview talking points (what to emphasize)

### Security decisions

- Why httpOnly cookie JWTs (tradeoffs vs localStorage tokens)
- How OTP hashing + TTL index prevents OTP database leakage risks
- Multi-layer brute-force protection (rate limits + account lockout)
- Request sanitization (NoSQL sanitize, HPP) + secure headers (Helmet)

### AI & scalability decisions

- Provider abstraction (Gemini/OpenRouter/Demo) reduces coupling
- PDF chunking strategy avoids token overflow and improves reliability
- Why we save history (user UX + auditability)

### Improvements you can propose

- Add CSRF token strategy (double-submit cookie or CSRF tokens) for high-risk deployments
- Add background jobs/queue for large PDF processing
- Add caching + streaming responses for faster UX
- Add structured logging, tracing, and more tests (Jest is configured but no test suite is currently included)

---

## License

MIT (as declared in backend/package.json)
