# 📄 AI Resume Analyzer (Simplified / Fresher-Friendly Version)

A simple MERN app where a user uploads a resume PDF and gets back an AI-generated ATS score, strengths, weaknesses, missing skills, improvement tips, and recommended job roles — powered by the Gemini API.

This version is intentionally kept **simple and interview-friendly**. No enterprise patterns, no Context API, no access/refresh token complexity.

---

## 🎨 Frontend Polish (Theme Toggle + Animations)

### CSS file structure

All CSS lives in `frontend/src/styles/`, split by purpose so each file is small and focused:

```
src/
├── index.css            # just imports all the files below, in the right order
└── styles/
    ├── theme.css         # color variables for light + dark mode
    ├── animations.css    # @keyframes + reusable animation classes
    ├── layout.css        # reset, body, page wrapper, full-page loader
    ├── navbar.css        # top navbar only
    ├── buttons.css       # all button variants + theme toggle button
    ├── auth.css          # Login + Register pages
    ├── dashboard.css     # Dashboard page (stats, upload box, history list)
    ├── analysis.css      # Analysis page + the ATS score circle
    └── cards.css         # the reusable .card box used everywhere
```

`index.css` only contains `@import` lines — open it first to see which file controls what, then open that specific file. Each file has Hindi/English comments explaining what each block does and why.

- **Dark/Light toggle**: a sun/moon button in the navbar. It's just one `useState` in `App.jsx` plus a `data-theme` attribute on `<html>` — no extra libraries. `index.css` defines two sets of CSS variables (`:root` for light, `[data-theme="dark"]` for dark), and every color in the app is built from those variables so the whole UI switches instantly.
- **Animations**: page transitions use a small `fadeInUp` keyframe, buttons have hover/press states with `transform` and `box-shadow`, the ATS score is an animated SVG circle that fills in on load, and history items fade out before being removed.
- **Why this is interview-safe**: it's still just `useState`, `useEffect`, and plain CSS — nothing here needs Context API, Framer Motion, or any animation library, so it stays consistent with the "no over-engineering" goal while looking a lot more finished.

---

## 🧠 How Authentication Works (explain this in interviews)

1. User logs in with email + password.
2. Backend checks the password with bcrypt.
3. Backend creates **one JWT** containing the user's id.
4. That JWT is sent to the browser as an **httpOnly cookie** (not stored in localStorage).
5. On every future request, the browser automatically sends that cookie.
6. A small `authMiddleware.js` reads the cookie, verifies the JWT, and attaches `req.userId`.
7. Logout just clears the cookie — there's no token blacklist or refresh logic.

This is simpler than access+refresh token setups but still secure, because `httpOnly` cookies can't be read by JavaScript (protects against XSS token theft).

---

## 🛠️ Tech Stack

- **Frontend:** React, React Router, Axios, plain CSS (one CSS file)
- **Backend:** Express, MongoDB + Mongoose, JWT, Bcrypt, cookie-parser
- **AI:** Groq API (free, fast — runs Llama models). Single prompt, single call — no pipelines.
- **File storage:** ImageKit

---

## 📁 Folder Structure

```
backend/
├── config/          # imagekit.js, gemini.js
├── controllers/      # authController.js, resumeController.js
├── middleware/        # authMiddleware.js  (just one file)
├── models/            # User.js, Resume.js
├── routes/            # authRoutes.js, resumeRoutes.js
└── server.js

frontend/
└── src/
    ├── components/   # Navbar, ResumeUpload, AnalysisCard
    ├── pages/        # Login, Register, Dashboard, Analysis
    ├── api.js        # one axios instance, withCredentials: true
    ├── App.jsx       # holds user state with useState, no Context
    └── index.css     # one CSS file for the whole app
```

Total backend files: **10**. Total frontend files: **~12**. You can read the whole thing in under an hour.

---

## 🚀 Running Locally

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your real keys
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:5173`.

> Important: because we use cookies for auth, the frontend axios instance uses `withCredentials: true`, and the backend CORS config uses `credentials: true` with an exact `FRONTEND_URL` (not `*`). Cookie auth will not work if these don't match.

---

## 📡 API Routes

| Method | Route | Protected | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create account, sets cookie |
| POST | /api/auth/login | No | Login, sets cookie |
| POST | /api/auth/logout | No | Clears cookie |
| GET | /api/auth/me | Yes | Returns logged-in user |
| POST | /api/resume/upload | Yes | Upload PDF, runs AI analysis |
| GET | /api/resume/history | Yes | List user's past reports |
| GET | /api/resume/:id | Yes | Get one report |
| DELETE | /api/resume/:id | Yes | Delete a report |

---

## 🤖 How the AI Part Works

One function, one prompt, one API call:

1. Extract text from the uploaded PDF (`pdf-parse`).
2. Plug that text into a single prompt string asking the AI for a JSON response.
3. Call `groq.chat.completions.create()` once, using the free Llama 3.3 70B model.
4. Parse the JSON the model returns and save it to MongoDB.

That's it — no multi-step chains, no agents, no streaming.

---

## 💬 How to Explain This Project in an Interview

- "I used JWT stored in an httpOnly cookie instead of localStorage, so the token can't be stolen via XSS."
- "I kept it to a single token instead of access+refresh tokens since that adds complexity that wasn't needed for this app's scale."
- "Auth state on the frontend is just a `useState` in the top-level App component — I didn't need Context API since there's only one place reading/writing the user."
- "The AI step is a single Gemini call with a JSON-structured prompt — I extract resume text server-side with `pdf-parse` and send it straight to Gemini."
