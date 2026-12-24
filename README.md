<div align="center">

# 🎯 InterviewIQ

**AI-Powered Mock Interview Platform built with the MERN Stack**

Upload your PDF resume, choose a role & interview mode, and let AI generate tailored interview questions designed around your experience.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Status](https://img.shields.io/badge/Status-Work_in_Progress-orange?style=flat-square)

</div>

---

## ✨ Features

### ✅ Currently Implemented
- **Hybrid Authentication**
  - Email & Password Sign Up / Login (`bcryptjs` + `JWT`)
  - Google Sign-In via Firebase Authentication (`signInWithPopup`)
  - Protected backend routes with Bearer token middleware (`authMiddleware`)
  - Protected frontend routes with Redux Toolkit + React Router
- **PDF Resume Upload & Parsing**
  - In-memory PDF uploads with `multer`
  - Text extraction using `pdf-parse` (v2)
- **AI Question Generation**
  - Generates 5 tailored interview questions using OpenRouter (`openai/gpt-4o-mini`)
  - Saves generated interviews to MongoDB tied to the authenticated user

### 🚧 Coming Next (Roadmap)
- Fetch user's past interviews & single interview details
- Interactive Interview Room (answer submission)
- AI Answer Evaluation with feedback & scoring
- Final Performance Report & Dashboard UI

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Redux Toolkit, React Router v7, Axios, React Icons, Firebase Auth |
| **Backend** | Node.js (ESM), Express 5, MongoDB, Mongoose 9, JWT, bcryptjs, Multer, `pdf-parse` v2, CORS, dotenv |
| **AI Service** | OpenRouter API (`openai/gpt-4o-mini`) via native `fetch` |

---

## 📁 Project Structure

```text
InterviewIQ/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── api/
│       │   └── axios.js        # Axios instance with JWT interceptor
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoutes.jsx
│       ├── config/
│       │   └── firebase.js     # Firebase Google Auth setup
│       ├── pages/
│       │   ├── Auth.jsx        # Login / Sign Up / Google Sign-In
│       │   └── Home.jsx
│       ├── redux/
│       │   ├── authSlice.js
│       │   └── store.js
│       └── App.jsx
│
├── server/                     # Express + MongoDB backend
│   └── src/
│       ├── config/
│       │   └── db.js           # MongoDB connection
│       ├── controllers/
│       │   ├── authController.js
│       │   └── interviewController.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   ├── errorMiddleware.js
│       │   └── uploadMiddleware.js
│       ├── models/
│       │   ├── Interview.js
│       │   └── User.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── interviewRoutes.js
│       ├── services/
│       │   └── openrouterService.js
│       ├── app.js
│       └── server.js
│
├── docs/                       # Study guides & notes
├── .gitignore
├── LEARNING_ROADMAP.md
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v20+ recommended)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **OpenRouter API Key** — [openrouter.ai](https://openrouter.ai/)
- **Firebase Project** (with Google Sign-In enabled) — [console.firebase.google.com](https://console.firebase.google.com/)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Setup Backend (`server/`)
```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/interviewiq
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

Start the backend dev server:
```bash
npm run dev
```

### 3. Setup Frontend (`client/`)
```bash
cd ../client
npm install
```

Create `client/.env`:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
```

Start the frontend dev server:
```bash
npm run dev
```

The app will run at **`http://localhost:5173`** and the API at **`http://localhost:5000`**.

---

## 🔌 API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user with email & password |
| `POST` | `/api/auth/login` | Public | Login with email & password |
| `POST` | `/api/auth/google` | Public | Sign in / register via Google |
| `GET` | `/api/auth/me` | Protected | Get the currently logged-in user |

### Interviews (`/api/interviews`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/interviews` | Protected | Upload resume PDF (`multipart/form-data`, field: `resume`) and generate AI interview questions |

---

## 🔐 Environment & Security Notes
- Never commit `.env` files — they are already excluded via `.gitignore`.
- For production deployments, upgrade Google Auth to verify Firebase ID tokens server-side using `firebase-admin`.

---

## 📄 License
This project is currently built for learning and portfolio purposes.
