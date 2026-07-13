# DebugAI — AI Error Explainer (with Authentication)

> Paste any error or stack trace. Get an instant AI explanation with root cause, step-by-step fix, and code examples. Protected by JWT authentication.

---

## Features

- 🔐 **Auth** — Register / Login / Logout with JWT sessions (7-day tokens)
- 🔍 **Root Cause Analysis** — understands why the error happened
- 🛠️ **Step-by-step Fix** — actionable numbered solution steps
- 💻 **Code Examples** — corrected snippets when relevant
- 🌐 **Multi-language** — JS, Python, Java, C#, Go, SQL, and more
- ⚡ **Severity & Difficulty ratings**
- 🛡️ **Prevention Tips**
- 💾 **File-based user store** — no database setup needed

---

## Quick Start

### Prerequisites
- Node.js 18+
- Free OpenRouter API key → [openrouter.ai/keys](https://openrouter.ai/keys)

### 1. Setup Backend

```bash
cd backend
npm install
copy .env.example .env       # Windows
# cp .env.example .env       # Mac/Linux
```

Edit `backend/.env`:
```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
JWT_SECRET=any_long_random_string_here
```

```bash
npm run dev
# ✅ Shows: OpenRouter Key: Loaded | JWT Secret: Loaded
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
# App opens at http://localhost:5173
```

### 3. Use the app

1. Open [http://localhost:5173](http://localhost:5173)
2. Register a new account
3. Paste any error message and click **Explain This Error**

---

## Project Structure

```
ai-error-explainer/
├── backend/
│   ├── src/
│   │   ├── index.js                    ← Express server
│   │   ├── db/
│   │   │   └── users.js                ← File-based user store (users.json)
│   │   ├── middleware/
│   │   │   └── auth.js                 ← JWT verification middleware
│   │   ├── controllers/
│   │   │   ├── authController.js       ← register / login / me
│   │   │   └── explainController.js    ← OpenRouter AI call
│   │   └── routes/
│   │       ├── auth.js                 ← POST /api/auth/register|login, GET /api/auth/me
│   │       └── explain.js              ← POST /api/explain (protected)
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                     ← Auth gate + main layout
│   │   ├── context/
│   │   │   └── AuthContext.jsx         ← Global auth state + localStorage
│   │   ├── pages/
│   │   │   └── AuthPage.jsx            ← Login / Register form
│   │   ├── components/
│   │   │   ├── Header.jsx              ← User menu + logout
│   │   │   ├── ErrorInput.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   └── ErrorAlert.jsx
│   │   ├── hooks/
│   │   │   └── useExplain.js           ← Auth-aware explain hook
│   │   └── utils/
│   │       └── api.js                  ← All API calls with Bearer token
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create new account |
| POST | `/api/auth/login` | ❌ | Login, receive JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| POST | `/api/explain` | ✅ | Explain an error |
| GET | `/health` | ❌ | Server health check |

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENROUTER_API_KEY` | ✅ | — | Free key from openrouter.ai/keys |
| `OPENROUTER_MODEL` | No | `meta-llama/llama-3.3-70b-instruct:free` | Free model to use |
| `JWT_SECRET` | ✅ | dev fallback | Secret for signing tokens — **change in production!** |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime |
| `PORT` | No | `3001` | Backend port |
| `FRONTEND_URL` | No | `http://localhost:5173` | CORS allowed origin |

---

## Free Models (OpenRouter)

| Model | Notes |
|---|---|
| `meta-llama/llama-3.3-70b-instruct:free` | Best quality ⭐ |
| `deepseek/deepseek-r1:free` | Great reasoning |
| `google/gemma-3-27b-it:free` | Fast responses |
| `mistralai/mistral-7b-instruct:free` | Lightweight |

---

## License

MIT
