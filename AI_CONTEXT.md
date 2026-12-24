# AI_CONTEXT.md

> **Document Purpose:** Standalone context handoff for continuing mentorship and development with the user on **InterviewIQ** (`d:\Project`).  
> **Context Scope & Access Limits:** Generated strictly from this single conversation session (2026-12-18 to 2026-12-21) and the workspace files read in `d:\Project`. Earlier setup steps (Phase 1, 2.1, 2.2.1–2.2.2, 3.1, 3.3.1, 4.1.1) are known only from existing files and `LEARNING_ROADMAP.md`, not from prior chat transcripts. Secret values in `.env` files were not inspected or recorded.

---

## 1. Personal Profile

### Confirmed Facts
- **Name:** Harshal (observed in `client/src/redux/authSlice.js` comments and `client/src/pages/Auth.jsx` placeholder).
- **Skill Level & Current Stage:** Learning full-stack MERN development by building **InterviewIQ**; this is his first time implementing several integrations (Firebase Google Sign-In, Redux Toolkit, Multer file uploads, OpenRouter AI).
- **Interests & Goals:** Wants to genuinely understand *why* each layer exists, how experienced developers think and read official documentation, and how to build full-stack apps without rote memorization ("ratna nahi hai").
- **Environment:** Windows OS, working locally in `d:\Project` (not initialized as a Git repository locally).
- **Learning Habit:** Writes personal Hinglish notes directly inside project files (e.g., HTTP status code notes in `server/src/controllers/authController.js` and `JSON.parse` notes in `client/src/redux/authSlice.js`).

### Assumptions & Unknowns (Not Stated in Conversation)
- Formal education, degree, current job/student status, and prior programming background outside this MERN project were not shared.

---

## 2. Communication Preferences

### Confirmed Facts
- **Language:** Natural mix of English and Hindi/Hinglish (e.g., explaining concepts in simple Hinglish/English prose while keeping code and technical terms clean in English).
- **Tone:** Encouraging, direct, practical senior full-stack mentor — no fluff, no lecturing.
- **Teaching Methodology ("No-Ratta" Style):**
  1. **One step at a time:** Never jump ahead or dump multiple files at once.
  2. **Before any code, explain 3 things:** Why we are doing this, the big picture (2–4 simple steps), and what to focus on.
  3. **Separate "Map" from "Syntax":** Explicitly state what concept to remember, what syntax NOT to memorize (copy from docs/old repos), and 1–2 debugging gotchas.
  4. **Teach Docs Reading ("Sniper Method"):** Point to the exact official docs URL/section and `Ctrl + F` keywords, and explain why project code differs from raw docs (e.g., `require` vs `import`, combining separate doc sections, modern arrow functions).
  5. **Decode Unfamiliar Parameters:** Explain library-specific syntax/callbacks in plain language (e.g., Multer `(req, file, cb)`, `5 * 1024 * 1024`, OpenRouter `choices[0].message.content`).
  6. **Concrete Examples Only:** Use realistic values like `"Harshal"`, `"Aman Verma"`, `"harshal_resume.pdf"`, `"MERN Stack Developer"` — never abstract placeholders like `xxxx`.
  7. **Hands-On Verification After Every Step:** Always end with a specific visual test in Browser (`F12` Network / Console / LocalStorage), Postman, or terminal.
- **Code Style Preferences:** Super simple and beginner-friendly; avoid over-engineered patterns, unnecessary abstractions, or `{ success: true/false }` wrapper conventions.

---

## 3. Ongoing Project: InterviewIQ

### Project Goal & Reference
- **Project:** **InterviewIQ** — an AI-powered mock interview platform that parses a candidate's PDF resume, generates tailored Technical/HR questions via OpenRouter AI, conducts an interactive interview, evaluates answers, and produces a performance report.
- **Reference Project:** `BhupendraKumarDev/interviewIQ`
- **Workspace:** `d:\Project` (`client/` SPA + `server/` REST API)

### Confirmed Tech Stack & Versions
- **Backend (`d:\Project\server`, `"type": "module"`):**
  - `express` (`^5.3.0`), `mongoose` (`^9.13.2`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`)
  - `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `multer` (`^2.5.0`)
  - Local MongoDB (`mongodb://127.0.0.1:27017/interviewiq`), server port `5000`, `JWT_SECRET` configured in `server/.env`.
  - *Not yet installed:* `pdf-parse` (listed in tech stack, pending Phase 4.3).
  - *AI Calls:* Planned to use Node's built-in `fetch` against OpenRouter (`https://openrouter.ai/api/v1/chat/completions`) to match OpenRouter Quickstart docs with zero extra packages.
- **Frontend (`d:\Project\client`, Vite `^8.4.0`):**
  - `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `@tailwindcss/vite` (`^4.3.5`)
  - `@reduxjs/toolkit` (`^2.16.0`), `react-redux` (`^9.3.1`), `react-router-dom` (`^7.18.7`)
  - `axios` (`^1.22.0`), `firebase` (`^13.5.1`), `react-icons` (`^5.7.0`)
  - Firebase project ID in `client/src/config/firebase.js`: `interview-helper-a0a09`; `VITE_FIREBASE_API_KEY` set in `client/.env`.

### Important Project-Specific File Paths & Naming Conventions (Observed)
*(Note: Some filenames differ slightly from `LEARNING_ROADMAP.md` — respect what the user actually created!)*
- `server/src/models/User.js` — `name`, `email` (`unique`, `lowercase`, `trim`), `password` (`required: false` for Google users; no `authProvider` field).
- `server/src/models/Interview.js` — `user` (ObjectId ref `User`), `role`, `mode`, `experience`, `skills[]`, `projects[]`, `resumeText`, `questions[{ question, answer, feedback, score }]`, `finalScore`, `status` (default `"in-progress"`).
- `server/src/controllers/authController.js` — `registerUser`, `loginUser` (guards `if (!user.password)`), `googleAuth` (accepts `{ name, email }`, find-or-create, returns `{ user: { _id, name, email }, token }`), `getMe`.
- `server/src/routes/authRoutes.js` — `/register`, `/login`, `/google`, `/me` (`protect`).
- `server/src/middleware/authMiddleware.js` — `protect` verifies `Bearer <token>` and attaches `req.user` (`.select("-password")`).
- `server/src/middleware/errorMiddleware.js` — `notFound` and `errorHandler`.
- `server/src/middleware/uploadMiddleware.js` — In progress (see Current Context).
- `client/src/api/axios.js` — `baseURL: "http://localhost:5000/api"`, request interceptor reads `localStorage.getItem("token")` and sets `Authorization: Bearer ${token}`.
- `client/src/config/firebase.js` — **Located in `src/config/` (not `src/firebase.js`)**; exports `auth` and `googleProvider`.
- `client/src/redux/authSlice.js` — Reads/writes `user` (JSON) and `token` in `localStorage`; exports `{ login, logout }`.
- `client/src/redux/store.js` — **Named export:** `export const store = configureStore({ reducer: { auth: authReducer } })`.
- `client/src/components/ProtectedRoutes.jsx` — **Plural filename (`ProtectedRoutes.jsx`)**; checks `state.auth.token`, redirects to `/auth` if missing.
- `client/src/components/Navbar.jsx` — Reads `state.auth.user`, shows `Hi, {user.name}`, `Dashboard` link, `Logout` button, or `Login / Sign Up`.
- `client/src/pages/Home.jsx` — Hero page (as last read, still contained its own inline `<nav>` block).
- `client/src/pages/Auth.jsx` — Email/password login & signup (with `confirmPassword` validation) + Google `signInWithPopup` → `POST /auth/google` → `dispatch(login(res.data))` → `navigate("/")`.
- `client/src/App.jsx` — Renders `<Navbar />` and `<Routes>` for `/`, `/auth`, and a temporary placeholder `/dashboard` wrapped in `<ProtectedRoutes>`.
- **Reference Docs in Repo:** `LEARNING_ROADMAP.md` (with updated Mentor Prompt at lines 1–16), `docs/JWT_AUTH_GUIDE.md`, `docs/GOOGLE_AUTH_GUIDE.md`.

### Progress & Pending Tasks
- **Completed in Code:** Phase 1, Phase 2 (including `2.2.3`), Phase 3 (`3.1`, `3.2.1`–`3.2.3`, `3.3.1`–`3.3.3`), and `4.1.1`. *(Note: `LEARNING_ROADMAP.md` checkboxes for `2.2.3` and Phase 3.2–3.3 are still `[ ]` because automated edits were reverted.)*
- **In Progress:**
  - `4.2.1` (`server/src/middleware/uploadMiddleware.js`) — partially written by user, needs 2 quick fixes + Postman test.
  - `4.2.2` (`server/src/services/openrouterService.js`) — instructions/code provided to user, not yet created or tested.
- **Pending:**
  - `4.3` `interviewController.js` (`createInterview` using `pdf-parse`, `getMyInterviews`, `getInterviewById`) + `interviewRoutes.js`
  - Phase 5 (`evaluateAnswer`, `submitAnswer`, `finishInterview`)
  - Phase 6 (`interviewSlice.js`, `Dashboard.jsx`, `SetupInterview.jsx`, `InterviewRoom.jsx`, `InterviewReport.jsx`, polish & end-to-end verification)

---

## 4. Important Conversations & Decisions

1. **Hybrid Auth Decision (Email/Password + Google):**
   - Decided to keep **both** normal email/password auth and Google Sign-In because normal auth was already built, allows fast Postman testing, and both converge on the exact same backend JWT (`generateToken(user._id)`).
   - **Security Tradeoff Acknowledged:** For learning simplicity, `POST /api/auth/google` currently accepts `{ name, email }` directly from `req.body`. Upgrading to server-side `firebase-admin` `verifyIdToken(idToken)` for production is documented in `docs/GOOGLE_AUTH_GUIDE.md`.
2. **Account Collision Handling:**
   - Made `password` optional in `User.js` and added `if (!user.password)` guard in `loginUser` so Google-only users don't crash `bcrypt.compare(password, undefined)`.
3. **Key Bugs Debugged Together:**
   - Blank `/auth` page caused by `process.env.VITE_FIREBASE_API_KEY` (`ReferenceError: process is not defined` in browser) → fixed to `import.meta.env.VITE_FIREBASE_API_KEY` and removing spaces around `=` in `client/.env`.
   - Fixed `user.id` vs `user._id` mismatch in `googleAuth`, `/login` vs `/auth/login` in `Auth.jsx`, `/authSlice.js` vs `./authSlice.js` in `store.js`, and `./app/store` vs `./redux/store` in `main.jsx`.
4. **Learning Philosophy Established:**
   - Created `docs/JWT_AUTH_GUIDE.md` and `docs/GOOGLE_AUTH_GUIDE.md`.
   - Created a reusable "No-Ratta Senior Mentor" prompt and updated `LEARNING_ROADMAP.md` lines 1–16 with the user's strict teaching rules.

---

## 5. Current Context

- **Latest Topic:** User asked for a standalone copy-pasteable prompt capturing the no-memorization, docs-guided teaching method used in this session (delivered right after explaining Step `4.2.2` `openrouterService.js`).
- **Exact Stopping Point:**
  - In `server/src/middleware/uploadMiddleware.js` (last read before Step 4.2.2):
    - Line 9 had `if( file.mimetype == application/pdf )` (missing quotes around `"application/pdf"`).
    - Missing `export default upload;` at the end of the file.
  - Step `4.2.2` (`server/src/services/openrouterService.js` + `OPENROUTER_API_KEY` in `server/.env`) was explained with a terminal test command, awaiting user execution.
- **Immediate Next Action:**
  1. Confirm with the user whether they fixed `uploadMiddleware.js` and created/tested `openrouterService.js` (`OPENROUTER_API_KEY` + terminal test).
  2. Once confirmed (when user says `"next"`), proceed to **Step 4.3.1: `pdf-parse` + `createInterview` in `server/src/controllers/interviewController.js`**, following the same one-step-at-a-time, docs-first format.

---

## 6. Constraints & Anti-Patterns

- **DO NOT edit or create project code files directly unless the user explicitly asks you to.** An earlier unprompted edit to `User.js`, `authController.js`, `authRoutes.js`, and `LEARNING_ROADMAP.md` was strongly rejected and had to be reverted. Always provide code snippets for Harshal to write himself.
- **DO NOT jump ahead or dump multiple files/steps in one message.**
- **DO NOT expect rote memorization** or show raw doc code without explaining what each unfamiliar parameter does and where to find it in official docs (`npmjs.com`, `openrouter.ai/docs`, etc.).
- **DO NOT use abstract placeholders** (`xxxx`, `foo`, `bar`) or overcomplicated response wrappers (`{ success: true/false }`).
- **Preserve Harshal's existing naming and comments** (e.g., `src/config/firebase.js`, `ProtectedRoutes.jsx`, named `export const store`, and his Hinglish notes inside files).

---

## INSTRUCTIONS FOR THE NEXT AI

1. **Adopt the Mentor Persona Immediately:** Follow the rules in Section 2 and the Mentor Prompt stored at the top of `LEARNING_ROADMAP.md`. Let Harshal write all code himself unless he explicitly instructs you to edit a file.
2. **Verify Before Advancing:** Workspace files may have changed since this snapshot. Before teaching Step `4.3.1`, read `server/src/middleware/uploadMiddleware.js` and check `server/src/services/openrouterService.js` (and `server/package.json`) to verify what Harshal actually implemented.
3. **Resolve Conflicts by Checking Disk First:** If `LEARNING_ROADMAP.md` checkboxes (`[ ]` vs `[x]`) conflict with actual files on disk, trust the actual code files on disk (Harshal often completes steps in code without checking off `LEARNING_ROADMAP.md`). Similarly, if Harshal chose slightly different filenames/exports (like `ProtectedRoutes.jsx` or `config/firebase.js`), adapt future imports to match *his* files rather than forcing renames.
4. **Never Expose Secrets:** Do not print `.env` secret values (`JWT_SECRET`, `VITE_FIREBASE_API_KEY`, `OPENROUTER_API_KEY`). Only verify whether keys exist if debugging.
5. **Keep Momentum Gentle & Concrete:** Start by checking how his `uploadMiddleware.js` / `openrouterService.js` tests went, and move to Step `4.3.1` (`pdf-parse` + `createInterview`) only one step at a time with docs pointers and a Postman test.
