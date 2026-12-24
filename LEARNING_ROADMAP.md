## Mentor Prompt (Use This When Building Step-by-Step)

```text
Act as my senior full-stack mentor and teach me while we build this step by step. This is my first time doing this, so follow these rules strictly:

1. One step at a time — do NOT jump ahead or dump multiple files at once.
2. Do NOT edit my project code files directly unless I explicitly ask you to—let me write the code myself so I learn.
3. Before any code, briefly explain:
   - Why we are doing this
   - The general steps / big picture
   - What I should focus on
4. Keep code super simple and beginner-friendly (no overcomplicated patterns, no `success: true/false` wrappers).
5. Explain using real concrete values/examples (not placeholders like `xxxx`).
6. Whenever we use a library (Multer, Axios, Redux, Firebase, etc.), explain every unfamiliar line/parameter simply AND tell me exact official docs keywords/sections to read—plus why real project code looks slightly different from raw docs.
7. After every step, give me a quick hands-on task so I can visually test and see it myself in the Browser (`F12` Network / Console / LocalStorage) or Postman.
```

---

# InterviewIQ — Learning Roadmap

**Reference Project:** [BhupendraKumarDev/interviewIQ](https://github.com/BhupendraKumarDev/interviewIQ)  
**Workspace:** `d:\Project`

---

## Project Overview

**InterviewIQ** is an AI-powered mock interview platform that parses a candidate's PDF resume, generates tailored technical/HR questions via OpenRouter AI, conducts an interactive interview, evaluates answers, and generates performance reports.

### Tech Stack
- **Frontend:** React + Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Firebase Auth (Google Sign-In), React Icons
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs, Multer, `pdf-parse`
- **AI Engine:** OpenRouter AI API

### High-Level Architecture
- `client/` — React SPA (handles UI, Firebase Google popup, Redux state, and sends JWT-authenticated requests via Axios)
- `server/` — Express REST API (handles JWT auth, PDF resume parsing, OpenRouter AI prompts, and MongoDB persistence)

---

## Realistic Day-Wise Schedule (~1.5–2 hrs/day)

*(Starts Dec 25, 2026 — relaxed "no-ratta" learning pace with hands-on testing after every step.)*

| Day | Date | Focus | Deliverables & Hands-On Check |
|---|---|---|---|
| **Day 1** | Dec 25 | Finish Interview Creation (Backend) | Fix `user: req.user._id` + `resumeText` in `interviewController.js`, create `interviewRoutes.js`, mount `/api/interviews` in `app.js`, test real PDF upload in Postman (`POST /api/interviews`) |
| **Day 2** | Dec 26 | Interview History Endpoints (Backend) | Add `getMyInterviews` (`GET /api/interviews`) and `getInterviewById` (`GET /api/interviews/:id`) with ownership check, wire routes, test in Postman |
| **Day 3** | Dec 27 | AI Evaluation & Finish Flow (Backend) | Add `evaluateAnswer(...)` in `openrouterService.js`, add `submitAnswer` (`POST /api/interviews/:id/answer`) & `finishInterview` (`POST /api/interviews/:id/finish`), test full backend flow in Postman |
| **Day 4** | Dec 28 | Redux Interview State & Dashboard (Frontend) | Create `client/src/redux/interviewSlice.js` (register in `store.js`), build `Dashboard.jsx` (past interviews list + "Start New Interview"), wire `/dashboard` in `App.jsx` |
| **Day 5** | Dec 29 | Setup Interview & PDF Upload UI (Frontend) | Build `SetupInterview.jsx` (role, mode, experience, PDF input), send `FormData` (`"resume"`) to `POST /api/interviews`, loading state + error handling |
| **Day 6** | Dec 30 | Live Interview Room & Report (Frontend) | Build `InterviewRoom.jsx` (question-by-question flow + progress) and `InterviewReport.jsx` (overall score + per-question feedback), add protected routes in `App.jsx` |
| **Day 7** | Dec 31 | Polish & End-to-End Testing | Loading/empty/error states across all pages, edge-case checks (non-PDF, wrong user, empty answer), full flow test: Auth → Resume → Questions → Answers → Report |

---

## Step-by-Step Breakdown

### Phase 1: Backend Foundation & Database
- **Step 1.1: Project & Environment Setup**
  - [x] 1.1.1 Initialize `server/package.json` with ES modules (`"type": "module"`) and `.gitignore`
  - [x] 1.1.2 Configure `server/.env` and `server/.env.example` (`PORT`, `MONGO_URI`, `CLIENT_URL`)
- **Step 1.2: Express Server & MongoDB Connection**
  - [x] 1.2.1 Create `server/src/config/db.js` to connect to local MongoDB
  - [x] 1.2.2 Create `server/src/middleware/errorMiddleware.js` (`notFound` and `errorHandler`)
  - [x] 1.2.3 Create `server/src/app.js` and `server/src/server.js` with `/api/health`

### Phase 2: Authentication & Security (JWT)
- **Step 2.1: User Model & JWT Middleware**
  - [x] 2.1.1 Create `server/src/models/User.js`
  - [x] 2.1.2 Create `server/src/middleware/authMiddleware.js` (`protect`)
- **Step 2.2: Auth Controllers & Routes**
  - [x] 2.2.1 Create `server/src/controllers/authController.js` (`registerUser`, `loginUser`, `getMe`)
  - [x] 2.2.2 Create `server/src/routes/authRoutes.js` and mount `/api/auth` in `app.js`
  - [x] 2.2.3 Add `googleAuth` controller + `POST /api/auth/google` route (and make `password` optional in `User.js` for Google users)

### Phase 3: Frontend Core, Auth UI & Redux Toolkit
- **Step 3.1: Frontend Base Setup**
  - [x] 3.1.1 Initialize Vite + React (`client/`) and install Tailwind CSS, Redux Toolkit, Router, Axios, Icons, Firebase
  - [x] 3.1.2 Create `client/src/api/axios.js` with base URL and JWT request interceptor
- **Step 3.2: Firebase & Redux Auth State**
  - [x] 3.2.1 Create `client/src/config/firebase.js` with Firebase config & Google Auth provider
  - [x] 3.2.2 Create `client/src/redux/authSlice.js` (`user`, `token`, `login`, `logout`)
  - [x] 3.2.3 Create `client/src/redux/store.js` and wrap `<App />` with `<Provider>` in `main.jsx`
- **Step 3.3: Auth Pages & Protected Routing**
  - [x] 3.3.1 Build initial [Home.jsx](file:///d:/Project/client/src/pages/Home.jsx) and [Auth.jsx](file:///d:/Project/client/src/pages/Auth.jsx) UI
  - [x] 3.3.2 Connect `Auth.jsx` form + "Continue with Google" button to `/api/auth/*` and Redux
  - [x] 3.3.3 Create `ProtectedRoutes.jsx` and `Navbar.jsx`

### Phase 4: Resume Upload & OpenRouter AI Question Generation (Backend)
- **Step 4.1: Resume & Interview Data Models**
  - [x] 4.1.1 Create `server/src/models/Interview.js` (and `Resume.js`)
- **Step 4.2: Multer PDF Upload & AI Service**
  - [x] 4.2.1 Create `server/src/middleware/uploadMiddleware.js` (Multer memory storage for PDFs)
  - [x] 4.2.2 Create `server/src/services/openrouterService.js` to analyze resume text and generate tailored questions
- **Step 4.3: Interview Creation & History Endpoints**
  - [ ] 4.3.1 Create `server/src/controllers/interviewController.js` (`createInterview`, `getMyInterviews`, `getInterviewById`)
  - [ ] 4.3.2 Create `server/src/routes/interviewRoutes.js` and mount `/api/interviews` in `app.js`

### Phase 5: Live Interview Engine & AI Evaluation (Backend)
- **Step 5.1: Answer Submission & AI Scoring**
  - [ ] 5.1.1 Add `evaluateAnswer(...)` in `openrouterService.js` to score an answer and give constructive feedback
  - [ ] 5.1.2 Add `submitAnswer` controller & `POST /api/interviews/:id/answer` route
- **Step 5.2: Final Report Generation**
  - [ ] 5.2.1 Add `finishInterview` controller to compute `finalScore`, mark `status: "completed"`, and return summary report

### Phase 6: Interview UI, Live Session & Analytics Dashboard (Frontend)
- **Step 6.1: Dashboard & Interview Setup**
  - [ ] 6.1.1 Create `client/src/redux/interviewSlice.js`
  - [ ] 6.1.2 Build `Dashboard.jsx` (past interviews list + "Start New Interview" button)
  - [ ] 6.1.3 Build `SetupInterview.jsx` (role, mode `Technical`/`HR`, PDF resume upload form)
- **Step 6.2: Live Interview & Report Views**
  - [ ] 6.2.1 Build `InterviewRoom.jsx` (question-by-question flow, answer input, progress indicator)
  - [ ] 6.2.2 Build `InterviewReport.jsx` (overall score, per-question AI feedback & scores)
- **Step 6.3: Final Polish & End-to-End Verification**
  - [ ] 6.3.1 Add loading states, inline error messages, and clean empty states across all pages
  - [ ] 6.3.2 Test full flow end-to-end (Auth → Resume Upload → AI Questions → Answers → Final Report)
