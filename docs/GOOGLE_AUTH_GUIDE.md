# Google Authentication (Firebase + Express + JWT) — Complete Guide

This guide explains how **Google Sign-In** works alongside your existing **JWT Auth** in **InterviewIQ** (covering Roadmap Steps **2.2.3**, **3.2.1**, and **3.3.2**).

---

## 1. The Big Confusion: "If We Use Firebase, Why Do We Still Need Express + MongoDB + JWT?"

This is the #1 question learners ask. Let's make it crystal clear:

- **Firebase Auth** only handles **identity verification** (*"Yes, Google confirms this person owns `rahul@gmail.com`"*).
- **Firebase does NOT know** about your MongoDB `User._id`, your `Interview` documents, your `Resume` records, or your Express `protect` middleware.

> **Real-World Analogy (Passport vs Hotel Keycard):**  
> - **Google / Firebase** is **Passport Control** at the airport — it proves who you are without you having to invent a new passport.  
> - **Your Express Backend** is the **Hotel Front Desk** — once it sees your verified identity, it creates/finds your profile in **MongoDB** and hands you the **hotel room keycard (your backend JWT)**.  
> - After check-in, every door in the hotel (`/api/interviews`, `/api/auth/me`) only checks **your hotel keycard (JWT)**!

Because both **Normal Login** and **Google Login** end by issuing the exact same backend JWT, the rest of your app stays 100% unified.

---

## 2. Complete End-to-End Google Auth Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant R as React (Auth.jsx + firebase.js)
    participant G as Firebase / Google Popup
    participant E as Express (POST /api/auth/google)
    participant DB as MongoDB (User)

    U->>R: Clicks "Continue with Google"
    R->>G: signInWithPopup(auth, googleProvider)
    G-->>U: User picks Google account & approves
    G-->>R: Returns Firebase User + ID Token

    R->>E: POST /api/auth/google (sends token / profile)
    E->>E: Verify token (Production mode)
    E->>DB: User.findOne({ email })
    alt User already exists
        DB-->>E: Existing user
    else First time Google user
        E->>DB: User.create({ name, email, authProvider: "google" })
        DB-->>E: New user
    end
    E->>E: generateToken(user._id) -> Backend JWT
    E-->>R: 200 OK { user, token }
    R->>R: Save { user, token } in Redux + localStorage
```

Notice the key takeaway: **Firebase lives on the authentication step; JWT lives on every API request after that.**

---

## 3. Two Approaches for `POST /api/auth/google` (Learning vs Production)

Before writing Step `2.2.3`, understand the difference between how simple tutorials do it vs how experienced developers ship it in production:

### Approach A: Simple / Learning Mode (`{ name, email }` in `req.body`)
1. React completes `signInWithPopup`.
2. React reads `result.user.displayName` and `result.user.email`.
3. React sends `POST /api/auth/google` with JSON `{ name, email }`.
4. Express finds or creates the MongoDB user by `email` and returns `{ user, token }`.

**Why beginners start here:** No extra backend setup needed (`firebase-admin` service account not required yet).  
**Why it is NOT safe for production:** Anyone using Postman/`curl` can send `{ "email": "someone@gmail.com" }` directly to `/api/auth/google` without ever signing into Google, and your server would trust it and give them a JWT!

### Approach B: Production / Senior Developer Mode (`idToken` Verification)
1. React completes `signInWithPopup`.
2. React gets a cryptographic **Firebase ID Token**: `const idToken = await result.user.getIdToken();`
3. React sends `POST /api/auth/google` with `{ idToken }`.
4. Express uses the `firebase-admin` SDK (`admin.auth().verifyIdToken(idToken)`) to verify with Google's public keys that the token is genuine, unexpired, and belongs to your Firebase project.
5. Express reads `name`, `email`, and `email_verified` **from the verified token**, NOT from `req.body`.

> **Rule of Thumb:** Never trust raw `email` or `userId` sent in `req.body` as proof of identity in a real deployed app. Verify the `idToken` on the server!

---

## 4. The 4 Edge Cases You Must Handle (Experienced Dev Checklist)

When your app supports **both** Normal Auth and Google Auth, they share the same `users` collection in MongoDB (`email` is `unique: true`). Think through every collision:

### Edge Case 1: Google users do NOT have a password
Right now in `server/src/models/User.js`, `password` is `required: true`.  
If you call `User.create({ name, email })` for a Google user, Mongoose will crash with:
`ValidationError: User validation failed: password: Path 'password' is required.`

**Fix:** Make `password` optional in `User.js`, and add `authProvider` so you always know how the account was created:
```js
password: {
  type: String,
  // Optional because Google Sign-In users do not have a local password
},
authProvider: {
  type: String,
  enum: ["local", "google"],
  default: "local",
},
```

### Edge Case 2: A Google-only user tries the Normal Email/Password Login form!
Look at `loginUser` in `server/src/controllers/authController.js`:
```js
const isMatch = await bcrypt.compare(password, user.password);
```
If `user` signed up via Google, `user.password` is `undefined`. Calling `bcrypt.compare("123456", undefined)` throws a runtime error (`500 Internal Server Error`)!

**Fix:** Guard `loginUser` right after checking `if (!user)`:
```js
if (!user.password) {
  return res.status(400).json({
    message: "This account uses Google Sign-In. Please continue with Google.",
  });
}
```

### Edge Case 3: A Normal (Email/Password) user later clicks "Continue with Google" with the same email
Because `email` is `unique: true`, calling `User.create(...)` blindly would crash with MongoDB `E11000 duplicate key error`.

**Fix:** Always `findOne({ email })` first:
- If `user` exists → log them in and issue a JWT (this smoothly links their Google sign-in to their existing account!).
- If `user` does not exist → `User.create(...)` and issue a JWT.
*(In production with `idToken` verification, check `if (!decodedToken.email_verified)` before auto-linking accounts.)*

### Edge Case 4: A Google user later tries to Register on `/api/auth/register`
Your existing `registerUser` already does:
```js
const existingUser = await User.findOne({ email });
if (existingUser) {
  return res.status(400).json({ message: "Email already registered" });
}
```
So that case is already protected!

---

## 5. Step-by-Step Implementation Guide

### Part A — Backend (Roadmap Step `2.2.3`)

#### 1. Update `server/src/models/User.js`
Remove `required: true` from `password` and add `authProvider` (and optionally `avatar` if you want to show Google profile pictures in the Navbar later):
```js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
```

#### 2. Add `googleAuth` in `server/src/controllers/authController.js`
Notice how extracting a tiny `sendAuthResponse` helper avoids repeating `{ user: ..., token: ... }` across `registerUser`, `loginUser`, and `googleAuth`:

```js
const formatAuthResponse = (user) => ({
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
  },
  token: generateToken(user._id),
});
```

Then `googleAuth` (shown first in **Learning Mode**, and right below in **Production `firebase-admin` Mode**):

**Option 1 — Learning Mode (`{ name, email }`):**
```js
export const googleAuth = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email,
        authProvider: "google",
      });
    }

    res.status(200).json(formatAuthResponse(user));
  } catch (error) {
    next(error);
  }
};
```

**Option 2 — Production Mode (`firebase-admin` verifying `idToken`):**
1. Install `firebase-admin` in `server/`: `npm install firebase-admin`
2. Initialize Firebase Admin once in `server/src/config/firebaseAdmin.js` using your Firebase service account credentials from `.env`.
3. In `googleAuth`:
```js
export const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: "Google ID token is required" });
    }

    // Cryptographically verified by Google/Firebase — cannot be spoofed!
    const decoded = await admin.auth().verifyIdToken(idToken);
    if (!decoded.email || !decoded.email_verified) {
      return res.status(401).json({ message: "Verified Google email required" });
    }

    let user = await User.findOne({ email: decoded.email });

    if (!user) {
      user = await User.create({
        name: decoded.name || decoded.email.split("@")[0],
        email: decoded.email,
        authProvider: "google",
      });
    }

    res.status(200).json(formatAuthResponse(user));
  } catch (error) {
    res.status(401).json({ message: "Invalid Google token" });
  }
};
```

#### 3. Mount the Route in `server/src/routes/authRoutes.js`
```js
import express from "express";
import {
  registerUser,
  loginUser,
  googleAuth,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.get("/me", protect, getMe);

export default router;
```

---

### Part B — Frontend Preview (Roadmap Steps `3.2.1` & `3.3.2`)

When you reach Phase 3, here is how the frontend connects to Step `2.2.3`:

#### 1. Firebase Console Setup
1. Go to [Firebase Console](https://console.firebase.google.com/) → Create/select project.
2. **Authentication → Sign-in method → Enable Google**.
3. **Project Settings → General → Your apps → Web app (`</>`)** → copy the config values.
4. Put them in `client/.env` (in Vite, client env vars **must** start with `VITE_`):
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   *(Make sure `client/.env` stays ignored in `.gitignore` — yours already ignores `client/.env`!)*

#### 2. `client/src/firebase.js` (Step `3.2.1`)
```js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
```

#### 3. Button Handler in `client/src/pages/Auth.jsx` (Step `3.3.2`)
```js
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import api from "../api/axios";

const handleGoogleAuth = async () => {
  try {
    setLoading(true);
    setError("");

    // 1. Open Google Popup via Firebase
    const result = await signInWithPopup(auth, googleProvider);

    // 2. Send to your Express backend
    // (Use idToken if using firebase-admin on backend, or { name, email } in learning mode)
    const idToken = await result.user.getIdToken();
    const { data } = await api.post("/auth/google", { idToken });

    // 3. Save { user, token } to Redux + localStorage — identical to normal login!
    dispatch(loginSuccess(data));
    navigate("/dashboard");
  } catch (err) {
    // Handle user closing the popup gracefully without showing a scary crash
    if (err.code === "auth/popup-closed-by-user") {
      setError("Sign-in popup was closed before completing.");
    } else {
      setError(err.response?.data?.message || "Google sign-in failed");
    }
  } finally {
    setLoading(false);
  }
};
```

---

## 6. Normal Auth vs Google Auth — Side-by-Side Summary

| Step | Normal Auth (`/register` & `/login`) | Google Auth (`/google`) |
| :--- | :--- | :--- |
| **Who verifies identity?** | Your backend (`bcryptjs` compares password hash) | Google / Firebase (`signInWithPopup` + `verifyIdToken`) |
| **Password in MongoDB?** | Required (hashed with `bcrypt`) | Empty / `undefined` (`authProvider: "google"`) |
| **Response to React** | `{ user, token }` (Backend JWT) | `{ user, token }` (Same Backend JWT!) |
| **After Login (`getMe`, `/interviews`)** | Protected by `protect` + `Authorization: Bearer <token>` | **100% Identical** (`protect` + `Authorization: Bearer <token>`) |
