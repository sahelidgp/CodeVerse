# CodeVerse — Real-Time Collaborative Interview & Pair Programming IDE

![CodeVerse Preview](frontend/public/screenshot.png)

### [Live Demo](https://codeverse-wkhy.onrender.com)

CodeVerse is a full-stack, real-time technical interview and pair-programming platform built as a clean monorepo. It brings together a VS Code-grade **Monaco IDE**, **bidirectional Socket.IO code synchronization**, **1-on-1 HD video & chat**, **live interviewer question pushing**, and **multi-language code execution** inside a custom dark obsidian studio interface.

---

## Key Features

- **Real-Time Collaborative Editor (Socket.IO):** Keystrokes, selected language, custom `stdin`, and `Run Code` output sync instantaneously between the interviewer and interviewee, with debounced MongoDB persistence.
- **Open Interview Rooms & Live Question Prompt:** Interviewers can launch an open room without a preset problem, copy a 1-click invite link, and type or update any coding question live—pushing it straight onto the interviewee's screen.
- **Standalone Online Compiler Mode + Practice Arena:**
  - **Interview Rooms:** Start with a clean, blank online compiler (no forced test cases), custom `Input (stdin)`, and real-time shared output.
  - **Solo Practice Mode:** Curated DSA problems with automated per-test-case matching (`Accepted` / `Wrong Answer`) and raw console logs.
- **4 Supported Languages (OneCompiler API):** Run **JavaScript**, **Python**, **Java**, and **C++** right in the browser.
- **1-on-1 HD Video & Session Chat:** Low-latency WebRTC video calling and persistent room chat powered by **Stream Video & Chat SDKs**.
- **Event-Driven Auth Sync:** **Clerk** authentication synced to **MongoDB** and **Stream** via **Inngest** background workflows.
- **Obsidian IDE Design System:** Custom dark theme built with `Space Grotesk` & `JetBrains Mono`, searchable live room lobby, searchable problem catalog, and interactive landing page architecture preview.

---

## Screenshots

![Code Execution](frontend/public/code_execution.png)
![Interview Room](frontend/public/interview.png)
![Dashboard](frontend/public/dashboard.png)

---

## Tech Stack

### Frontend
- **React 19 & Vite 8:** Fast SPA with resizable split-pane IDE layout (`react-resizable-panels`).
- **Monaco Editor:** VS Code editing engine with font-size controls (`A-` / `A+`) and syntax highlighting for JS, Python, Java, and C++.
- **Socket.IO Client & TanStack React Query:** Real-time editor/room sync alongside fast API state caching.
- **Tailwind CSS v4 & DaisyUI v5:** Custom `codeverse` obsidian theme.
- **Clerk & Stream SDKs:** Authentication, WebRTC video calls, and live chat.

### Backend
- **Node.js & Express 5:** REST API and HTTP server hosting **Socket.IO**.
- **MongoDB & Mongoose:** Persistent users, interview sessions, room code/language snapshots, and live questions.
- **Clerk Express, Stream Node SDK & Inngest:** Route protection, token/room provisioning, and async user sync.

### Execution Engine
- **OneCompiler API (RapidAPI):** Compiles and executes JavaScript, Python, Java, and C++ with custom `stdin` support.

---

## Project Architecture

```text
CodeVerse/
├── .github/
│   └── ci.yml                       # GitHub Actions CI build pipeline
├── backend/
│   ├── src/
│   │   ├── controllers/             # Chat token & session controllers
│   │   ├── lib/                     # DB, env, Inngest, Socket.IO, Stream setup
│   │   ├── middleware/              # Clerk protectRoute middleware
│   │   ├── models/                  # Mongoose schemas (Session, User)
│   │   ├── routes/                  # Express API routes
│   │   └── server.js                # Express + Socket.IO server entry point
│   └── package.json
├── frontend/
│   ├── public/                      # Static assets & language icons (js, py, java, cpp)
│   ├── src/
│   │   ├── api/                     # Axios API wrappers
│   │   ├── components/              # Navbar, BrandLogo, Editor, Output, VideoCallUI, Lobby
│   │   ├── data/                    # Curated coding problems & language configs
│   │   ├── hooks/                   # React Query & Stream client hooks
│   │   ├── lib/                     # Axios, OneCompiler, Stream & UI utilities
│   │   ├── pages/                   # Home, Dashboard, Problems, Problem, Session
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
└── package.json                     # Root build & start scripts
```

---

## Local Setup

### 1. Backend (`backend/.env`)
```env
PORT=3000
DB_URL=your_mongodb_connection_string
NODE_ENV=development
CLIENT_URL=http://localhost:5173
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
INGEST_EVENT_KEY=your_inngest_event_key
INGEST_SIGNING_KEY=your_inngest_signing_key
```

### 2. Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3000/api
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_STREAM_API_KEY=your_stream_api_key
VITE_RAPIDAPI_KEY=your_onecompiler_rapidapi_key
```

### 3. Run Locally
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Deployment (Render)

Using the root `package.json` monorepo scripts:
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** Configure all backend and `VITE_*` frontend variables listed above (with `NODE_ENV=production`).

---

## Author

**Saheli Mahanty**  
- [GitHub](https://github.com/sahelidgp)
- [LinkedIn](https://www.linkedin.com/in/saheli-mahanty-a2216330b/)
