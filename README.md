# CodeVerse — All-in-One Real-Time Technical Interview & Pair Programming Studio

![CodeVerse Landing Page](frontend/public/screenshot.png)

### [Live Demo](https://codeverse-wkhy.onrender.com)

## About

**CodeVerse** is an all-in-one, real-time **peer coding**, **pair programming**, and **collaborative technical interview** platform built to eliminate context switching. Instead of juggling a video call in one tab, a coding prompt in a document, and an external compiler in another window, CodeVerse unifies **real-time peer coding (Socket.IO-synced Monaco IDE)**, **1-on-1 HD video & chat**, **live interviewer question delivery**, and a **multi-language online compiler** inside a single obsidian-themed workspace.

---

## Why CodeVerse? (Standout Features)

- **Real-Time Peer Coding & Pair Programming (Socket.IO):** Code side-by-side with a peer or candidate in the same room—every keystroke, language switch (`solution.js` / `solution.py` / `Solution.java` / `solution.cpp`), `Input (stdin)`, and `Run Code` output synchronizes instantaneously across both screens, with debounced MongoDB persistence and live presence tracking (`2/2 online`).
- **One Platform — Zero Tab Switching:** Video call, session chat, live question prompt, shared Monaco code editor, `stdin`, and compiler output all live together in resizable split panes.
- **Live Question Input Field for Interviewers:** Launch an **Open Interview Room** without being restricted to preset problems. Type or paste any custom question (with title and difficulty) into the in-room input field and submit—it pushes straight onto the interviewee's screen in real time, and can be edited anytime for follow-up questions.
- **1-Click Shareable Invite Link:** Copy the room URL directly from the interview header (`Invite Link`) and share it with your peer or candidate to join the 1-on-1 room instantly.
- **Standalone Online Compiler + Solo Practice Mode:**
  - **Solo Online Compiler (`/compiler`):** Dedicated standalone sandbox for solo practice—write and run arbitrary **JavaScript, Python, Java, or C++** snippets with side-by-side **Custom Input (`stdin`)** and **Output**, per-language draft retention, one-click starter **Templates**, **Copy**, **Download**, and execution timing.
  - **Live Interview Rooms:** Opens with a clean, blank online compiler (no forced test cases), custom `stdin`, and shared execution output (`EXIT 0` / `ERROR`).
  - **Practice Arena:** Curated DSA problems with search, difficulty filters, automated per-test-case checking (`Accepted` / `Wrong Answer`), and confetti feedback.
- **4 Languages Out of the Box (OneCompiler API):** Execute **JavaScript**, **Python**, **Java**, and **C++** seamlessly in the browser.
- **1-on-1 HD Video & Session Chat:** Low-latency WebRTC video and persistent room messaging powered by **Stream Video & Chat SDKs**.
- **Event-Driven Auth Sync:** **Clerk** authentication synced automatically to **MongoDB** and **Stream** via **Inngest** background workflows.

---

## Screenshots

### 1. Interactive System Architecture Preview (Pre-Login)
![System Architecture Preview](frontend/public/architecture_preview.png)

### 2. Core Platform Capabilities
![Core Platform Capabilities](frontend/public/capabilities.png)

### 3. Command Dashboard & Live Room Lobby
![CodeVerse Dashboard](frontend/public/dashboard.png)

### 4. Launch Interview Room (Open Room or Preset Problem)
![Launch Interview Room Modal](frontend/public/launch_room.png)

### 5. Live Interview Room (Question Input, Real-Time C++ Sync & HD Video)
![CodeVerse Live Interview Room](frontend/public/interview.png)

### 6. Practice Problems Catalog
![CodeVerse Practice Problems](frontend/public/problems.png)

### 7. Solo Practice IDE & Automated Test Verification
![CodeVerse Code Execution](frontend/public/code_execution.png)

### 8. Standalone Solo Online Compiler
![Solo Online Compiler](frontend/public/solo_compiler.png)

---

## Tech Stack

### Frontend
- **React 19 & Vite 8:** Fast SPA with resizable split-pane IDE layout (`react-resizable-panels`).
- **Monaco Editor (`@monaco-editor/react`):** Dedicated per-language models (`solution.js`, `solution.py`, `Solution.java`, `solution.cpp`), `Clear` control, and `A-` / `A+` font-size controls.
- **Socket.IO Client & TanStack React Query:** Real-time editor, output, presence, and question synchronization alongside API state caching.
- **Tailwind CSS v4 & DaisyUI v5:** Custom `codeverse` dark obsidian theme (`Space Grotesk` + `JetBrains Mono`).
- **Clerk & Stream SDKs:** Authentication, WebRTC video calls, and live chat.

### Backend
- **Node.js & Express 5:** REST API and HTTP server hosting **Socket.IO**.
- **MongoDB & Mongoose:** Persistent users, interview sessions, live room code/language snapshots, and custom questions.
- **Clerk Express, Stream Node SDK & Inngest:** Route protection, token/room provisioning, and async user sync.

### Execution Engine
- **OneCompiler API (RapidAPI):** Compiles and executes JavaScript, Python, Java, and C++ with proper file extensions and custom `stdin` support.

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
│   ├── public/                      # Screenshots, hero assets & language icons
│   ├── src/
│   │   ├── api/                     # Axios API wrappers
│   │   ├── components/              # Navbar, BrandLogo, Editor, Output, VideoCallUI, Lobby
│   │   ├── data/                    # Curated coding problems & language configs
│   │   ├── hooks/                   # React Query & Stream client hooks
│   │   ├── lib/                     # Axios, OneCompiler, Stream & UI utilities
│   │   ├── pages/                   # Home, Dashboard, Compiler, Problems, Problem, Session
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
