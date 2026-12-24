# JWT Authentication — Complete Guide (Basics to InterviewIQ Implementation)

This guide explains **JWT (JSON Web Token) Authentication** from absolute zero, and maps every concept directly to the files in your **InterviewIQ** project.

---

## 1. The Core Problem: Why Do We Need Authentication?

HTTP (the protocol your browser and Express server use to talk) is **stateless**.

That means every time React sends a request to Express:
1. Request 1: `POST /api/auth/login` → Server checks your password and says *"Welcome, Rahul!"*
2. Request 2: `GET /api/interviews` → Server has **total amnesia**. It does not remember Request 1 at all!

So how does the server know **who** is asking for interviews on Request 2, without asking for your email and password on every single click?

### Two Ways to Solve This
1. **Server Sessions (Old school):** Server saves `"sessionId_123 = Rahul"` in memory/database and gives the browser a cookie with `sessionId_123`.
2. **JWT — JSON Web Token (What InterviewIQ uses):** Server gives the browser a **signed digital ID card** (a string called a JWT). On every future request, the browser shows that ID card in the request header. The server verifies the signature mathematically — no session lookup table needed!

> **Real-World Analogy:**  
> Think of a music concert. At the gate, you show your ticket (email + password). The guard checks it and puts a **tamper-proof wristband** (JWT) on your wrist. Inside the venue, every stall (`GET /api/auth/me`, `POST /api/interviews`) just checks your wristband — you don't have to show your ticket again.

---

## 2. What Does a JWT Actually Look Like?

A JWT is just a long string with **three parts separated by dots (`.`)**:

```text
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2NWE...In0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
└─────────────── Header ─────────────┘└──── Payload ─────┘└──────────────── Signature ────────────────┘
```

1. **Header:** Which signing algorithm is used (e.g., `HS256`) and token type (`JWT`).
2. **Payload:** The data you put inside (called *claims*), such as `{ "id": "665a123...", "iat": 1717000000, "exp": 1717604800 }`.
3. **Signature:** Created by mixing `Header + Payload + process.env.JWT_SECRET` using a cryptographic hash.

### Crucial Security Rule (Beginner Trap!)
> **JWT Payload is ENCODED (Base64), NOT ENCRYPTED!**  
> Anyone who sees your token can decode the Header and Payload on `jwt.io` and read `{ "id": "..." }`.  
> - **NEVER** put passwords, credit cards, or secrets inside a JWT payload.  
> - **WHY IS IT STILL SAFE?** Because nobody can **modify** `{ "id": "rahul" }` to `{ "id": "admin" }` without breaking the **Signature** — only your server knows `JWT_SECRET`!

---

## 3. Password Security Basics (`bcryptjs`)

Before we issue a JWT on login, we have to store passwords safely during registration.

- **Plain text (NEVER do this):** Saving `"mypassword123"` directly in MongoDB. If your DB leaks, every user's password is exposed.
- **Encryption (2-way):** Can be locked and unlocked with a key. Still risky if the key leaks.
- **Hashing (1-way — what we use):** Turns `"mypassword123"` into an irreversible scrambled string like `$2b$10$9vK...`. You cannot turn the hash back into `"mypassword123"`.

### What is `10` in `bcrypt.hash(password, 10)`?
That number (`10`) is the **salt rounds (cost factor)**:
- **Salt:** Random characters added before hashing so two users with the same password `"123456"` get completely different hashes in MongoDB.
- **Rounds (`10`):** Makes hashing intentionally a little slow (~60–100ms), so hackers cannot guess millions of passwords per second.

During login, we don't "decrypt" the stored password. Instead, `bcrypt.compare(enteredPassword, user.password)` hashes `enteredPassword` using the same salt and checks if the two hashes match.

---

## 4. How JWT Auth Works End-to-End in InterviewIQ

```mermaid
sequenceDiagram
    participant C as React Client (axios.js)
    participant R as Express Router (/api/auth)
    participant Ctrl as authController.js
    participant MW as authMiddleware.js (protect)
    participant DB as MongoDB (User)

    Note over C,DB: 1. Registration / Login
    C->>R: POST /api/auth/login { email, password }
    R->>Ctrl: loginUser()
    Ctrl->>DB: User.findOne({ email })
    DB-->>Ctrl: user document (with hashed password)
    Ctrl->>Ctrl: bcrypt.compare(password, user.password)
    Ctrl->>Ctrl: jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" })
    Ctrl-->>C: 200 OK { user: { _id, name, email }, token }
    C->>C: Save token in localStorage & Redux

    Note over C,DB: 2. Accessing a Protected Route
    C->>R: GET /api/auth/me (Header: Authorization: Bearer <token>)
    R->>MW: protect()
    MW->>MW: jwt.verify(token, JWT_SECRET) -> { id }
    MW->>DB: User.findById(id).select("-password")
    DB-->>MW: user (without password)
    MW->>Ctrl: next() with req.user attached
    Ctrl-->>C: 200 OK { user: req.user }
```

---

## 5. Step-by-Step Code Walkthrough (Your Project Files)

Let's trace each file in the exact order a request touches it.

### Step 1: Environment Variable (`server/.env`)
Your server needs a secret key to sign and verify tokens:
```env
JWT_SECRET=your_long_random_secret_key_here
```
- **Rule:** Never hardcode `JWT_SECRET` in `.js` files, and never commit `.env` to Git (your root `.gitignore` already ignores `server/.env`).
- **Good habit:** Add `JWT_SECRET=` as an empty placeholder in `server/.env.example` so anyone cloning your repo knows it is required.

---

### Step 2: The User Schema — `server/src/models/User.js`
```js
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
  },
  { timestamps: true }
);
```
**Why each option matters:**
- `unique: true` on `email`: MongoDB creates a unique index so two accounts can never share the same email.
- `lowercase: true` + `trim: true`: Prevents `"Rahul@Gmail.com "` and `"rahul@gmail.com"` from being treated as different accounts.
- `timestamps: true`: Automatically adds `createdAt` and `updatedAt`.

*(In Step 2.2.3 for Google Auth, we will make `password` optional for Google-only users.)*

---

### Step 3: Auth Controllers — `server/src/controllers/authController.js`

#### A. Token Generator Helper
```js
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};
```
- `{ id: userId }` is the **payload**. We only put the user's MongoDB `_id` inside.
- `expiresIn: "7d"` means the token automatically expires after 7 days, forcing a fresh login.

#### B. `registerUser` (`POST /api/auth/register`)
What happens line-by-line:
1. Read `{ name, email, password }` from `req.body`.
2. Validate none are empty (`400 Bad Request` if missing).
3. Check `User.findOne({ email })` — if found, return `400` (`"Email already registered"`).
4. Hash password: `const hashedPassword = await bcrypt.hash(password, 10);`
5. Save user in MongoDB with `hashedPassword`.
6. Return `201 Created` with `{ user: { _id, name, email }, token }`.
   - Notice we **manually pick** `_id, name, email` instead of sending the whole `user` object so `user.password` is **never** sent to the frontend!

#### C. `loginUser` (`POST /api/auth/login`)
What happens line-by-line:
1. Validate `{ email, password }` exist (`400` if missing).
2. Find user: `const user = await User.findOne({ email });`
3. If `!user` → return `401` (`"Invalid email or password"`).
4. Compare passwords: `const isMatch = await bcrypt.compare(password, user.password);`
5. If `!isMatch` → return `401` (`"Invalid email or password"`).
6. Return `{ user: { _id, name, email }, token }`.

> **Pro Tip — Why do both wrong email and wrong password return the exact same message?**  
> If you say `"Email not found"` vs `"Wrong password"`, attackers can probe your API to discover which emails have accounts on your platform (called **Account Enumeration**). Keeping the message generic (`"Invalid email or password"`) prevents this.

#### D. `getMe` (`GET /api/auth/me`)
```js
export const getMe = (req, res) => {
  res.json({ user: req.user });
};
```
So simple because the `protect` middleware already did all the hard work before `getMe` ran!

---

### Step 4: The Gatekeeper Middleware — `server/src/middleware/authMiddleware.js`

Whenever a route needs a logged-in user (like `/api/auth/me` or `/api/interviews`), Express runs `protect` **before** the controller:

```js
export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
```

**How each line works:**
1. **`req.headers.authorization?.split(" ")[1]`**  
   HTTP clients send the token like this:
   `Authorization: Bearer eyJhbGciOi...`  
   `.split(" ")` splits it into `["Bearer", "eyJhbGciOi..."]`, and `[1]` grabs the token part.
2. **`jwt.verify(token, process.env.JWT_SECRET)`**  
   Checks two things:
   - Was this token signed with **our** `JWT_SECRET` (not tampered with)?
   - Is it still within the `7d` expiry window?  
   If either fails, `jwt.verify` throws an error and the `catch` block returns `401 Unauthorized`.
3. **`User.findById(decoded.id).select("-password")`**  
   Fetches the fresh user from MongoDB and explicitly strips out `password` (`.select("-password")`).
4. **`next()`**  
   Hands control to the actual route controller (`getMe`, `createInterview`, etc.), which can now read `req.user`!

> **Good edge-case check to add later:**  
> What if a user's token is still valid, but their account was deleted from MongoDB? `User.findById(...)` returns `null`. Adding `if (!req.user) return res.status(401).json({ message: "User not found" });` right before `next()` handles that cleanly.

---

### Step 5: Wiring Routes in `authRoutes.js` & `app.js`

In `server/src/routes/authRoutes.js`:
```js
router.post("/register", registerUser);   // Public
router.post("/login", loginUser);         // Public
router.get("/me", protect, getMe);        // Protected (middleware runs first!)
```
And in `server/src/app.js`:
```js
app.use("/api/auth", authRoutes);
```
Because of that mount prefix, `/register` becomes `POST /api/auth/register`, `/login` becomes `POST /api/auth/login`, and `/me` becomes `GET /api/auth/me`.

---

### Step 6: Frontend Automatic Token Attachment — `client/src/api/axios.js`

```js
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```
**Why interceptors are awesome:**  
Instead of manually writing `{ headers: { Authorization: "Bearer ..." } }` in 15 different React components, this interceptor runs automatically before **every** outgoing `api.get(...)` / `api.post(...)` call. If a token exists in `localStorage`, it attaches it!

---

### Step 7: What Happens Next on the Frontend (Phase 3 Preview)
When you build `authSlice.js` and `ProtectedRoute.jsx` in Phase 3:
1. On Register/Login success, Redux saves `{ user, token }` in state **and** writes `token` to `localStorage`.
2. On page refresh, Redux memory resets — so on app startup, if `localStorage` has a `token`, the app calls `GET /api/auth/me` to restore `user` in Redux!
3. `ProtectedRoute.jsx` checks if `token` / `user` exists; if not, it redirects to `/auth`.
4. On Logout, Redux clears `{ user: null, token: null }` and calls `localStorage.removeItem("token")`.

---

## 6. How to Test JWT Auth Yourself (Checklist)

Before moving past Phase 2, you can verify everything works using Postman / Thunder Client / `curl`:

1. **Register a user:** `POST http://localhost:5000/api/auth/register` with JSON `{ "name": "Test", "email": "test@example.com", "password": "password123" }` → Expect `201` + `user` + `token`.
2. **Duplicate email check:** Send the same request again → Expect `400` (`"Email already registered"`).
3. **Login:** `POST http://localhost:5000/api/auth/login` with `{ "email": "test@example.com", "password": "password123" }` → Expect `200` + `token`.
4. **Protected route WITHOUT token:** `GET http://localhost:5000/api/auth/me` → Expect `401` (`"No token"`).
5. **Protected route WITH token:** `GET http://localhost:5000/api/auth/me` with header `Authorization: Bearer <paste-token-here>` → Expect `200` + your user object (no `password` field!).
6. **Protected route WITH tampered token:** Change 1 character in the token → Expect `401` (`"Invalid token"`).

---

## 7. Common Beginner Mistakes to Avoid

| Mistake | What breaks | Fix |
| :--- | :--- | :--- |
| Forgetting `return` before `res.status(400).json(...)` | Express keeps executing the rest of the function and crashes with `Cannot set headers after they are sent` | Always `return res.status(...).json(...)` on early exits |
| Returning the raw Mongoose `user` object | `password` hash leaks in API response | Pick safe fields `{ _id, name, email }` or use `.select("-password")` |
| Not keeping `JWT_SECRET` in `.env` | `jwt.sign` throws `secretOrPrivateKey must have a value` | Set `JWT_SECRET` in `server/.env` and ensure `dotenv.config()` runs at startup |
| Storing JWT inside a plain Redux state without `localStorage` | Refreshing the browser logs the user out | Persist `token` in `localStorage` (or an `httpOnly` cookie in stricter apps) |
