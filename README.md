# 💼 Tracksey — Job Application & Career Consistency Hub

[![Node.js >=22](https://img.shields.io/badge/Node.js-%3E%3D22-brightgreen.svg)](https://nodejs.org/)
[![React 18](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict%205.x-blue.svg)](https://www.typescriptlang.org/)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2%20(Rust)-24c8db.svg)](https://tauri.app/)
[![SQLite WAL](https://img.shields.io/badge/Database-SQLite%203%20WAL%20%7C%20Turso-003B57.svg)](https://sqlite.org/)
[![Upload Guardian](https://img.shields.io/badge/Uploads-Tiered%20PDF%20Compression-2EA44F.svg)](board_website/frontend/src/utils/pdfCompressor.ts)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Web-orange.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A high-performance, privacy-focused **Job Application Tracker & Career Management Hub** engineered with an interactive Kanban pipeline, **1-Click Universal Job Clipper** (in-page floating modal), **1-4-7 Spaced Repetition DSA Practice**, daily engineering learnings, Pomodoro focus sprints with Web Audio sound presets, streak gamification, dual storage (Local Database & 1-Click Google Drive), AES-256-GCM encryption, and cross-platform **Windows, macOS & Linux** desktop apps.

---

<div align="center">

## 📥 Get Tracksey Desktop (Windows · macOS · Linux)

Choose the edition for your operating system:

<br/>

<a href="https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Setup.exe">
  <img src="https://img.shields.io/badge/🚀_WINDOWS_INSTALLER-Job--Tracker--Setup.exe-0078D4?style=for-the-badge&logo=windows&logoColor=white" alt="Download Job-Tracker-Setup.exe" height="44" />
</a>
&nbsp;&nbsp;
<a href="https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/JobTracker.exe">
  <img src="https://img.shields.io/badge/⚡_WINDOWS_PORTABLE-JobTracker.exe-2EA44F?style=for-the-badge&logo=windows&logoColor=white" alt="Download JobTracker.exe Portable" height="44" />
</a>
&nbsp;&nbsp;
<a href="https://github.com/varunchandra10/job_kanban_board/releases/latest">
  <img src="https://img.shields.io/badge/🍎_macOS_&_🐧_LINUX-GitHub_Releases_(.dmg_/_deb_/_AppImage)-181717?style=for-the-badge&logo=github&logoColor=white" alt="Download macOS & Linux from GitHub Releases" height="44" />
</a>

<br/><br/>

[![Download Windows ZIP Bundle](https://img.shields.io/badge/Windows_ZIP_Bundle-Job--Tracker--Windows.zip-8A2BE2?style=flat-square&logo=archive&logoColor=white)](https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Windows.zip)
[![GitHub Releases](https://img.shields.io/badge/Releases-All_Platforms-0078D4?style=flat-square&logo=github&logoColor=white)](https://github.com/varunchandra10/job_kanban_board/releases)
[![Web App](https://img.shields.io/badge/Web_App-kanban--board--job.vercel.app-F97316?style=flat-square&logo=vercel&logoColor=white)](https://kanban-board-job.vercel.app)
[![Installation Guide](https://img.shields.io/badge/Docs-Installation_Guide-2EA44F?style=flat-square&logo=gitbook&logoColor=white)](docs/INSTALLATION.md)
[![Desktop Guide](https://img.shields.io/badge/Docs-Desktop_Guide-FFA500?style=flat-square&logo=gitbook&logoColor=white)](docs/DESKTOP_GUIDE.md)
[![Architecture Guide](https://img.shields.io/badge/Docs-Architecture_Guide-6F42C1?style=flat-square&logo=gitbook&logoColor=white)](docs/ARCHITECTURE.md)

</div>

---

## ⚡ Quick Start: Desktop Setup

### Windows
- **1-Click Installer (Recommended):** Download [**`Job-Tracker-Setup.exe`**](install_apps/Job-Tracker-Setup.exe) and double-click to install with shortcuts and `jobtracker://` protocol support.
- **Standalone Portable App:** Download [**`JobTracker.exe`**](install_apps/JobTracker.exe) or [**`Job-Tracker-Windows.zip`**](install_apps/Job-Tracker-Windows.zip) and run from any folder.
- *SmartScreen note:* If Windows displays *"Windows protected your PC"*, click **More info** &rarr; **Run anyway**.

### macOS (Intel & Apple Silicon)
1. Download the `.dmg` installer (`x86_64` or `aarch64`) from [**GitHub Releases**](https://github.com/varunchandra10/job_kanban_board/releases/latest).
2. Drag **Tracksey** into **Applications**.
3. *Gatekeeper note:* On first launch for unsigned builds, **Right-click → Open** (or run `xattr -cr /Applications/Tracksey.app`).

### Linux / Ubuntu
1. Download the `.deb` or `.AppImage` package from [**GitHub Releases**](https://github.com/varunchandra10/job_kanban_board/releases/latest).
2. Install `.deb` with `sudo apt install ./Tracksey_*.deb` or mark `.AppImage` executable (`chmod +x *.AppImage`).

---

## 🌟 Key Highlights & Engineering Features

### 📋 Interactive Kanban Pipeline & Batch Reordering
- **5-Stage Hiring Workflow**: Organize applications across `Applied`, `Interviewing`, `Offer`, `Rejected`, and `Wishlist`.
- **Batch Parameterized SQL Reordering**: Cross-stage moves execute consolidated parameterized `CASE` statements, updating source and destination positions in 2 statements rather than 30–60 sequential queries.
- **Strict Component Memoization**: `ApplicationCard` wrapped in `React.memo` with strict equality comparison, isolating drag re-renders strictly to moved cards rather than the entire 50+ card board.
- **Detailed Tracking**: Track company, job title, salary range, work location, deadlines, recruiter contacts, and portal login notes.
- **Tailored Resumes**: Attach resumes and cover letters per role with centralized Google Drive collision checks.

### 📄 Tiered PDF Compression Engine & Upload Guardian
- **Vercel Serverless Compliance**: Eliminates HTTP 413 upload rejections by enforcing client and server compression pass under Vercel's 4.5 MB payload limit.
- **Smart Tiered Upload Policy**:
  - Files **< 4.5 MB**: Upload directly without altering quality.
  - Files **4.5 MB – 7.0 MB**: Automatically optimized client-side to < 4.5 MB via Canvas and `pdf-lib` with real-time toast feedback.
  - Files **> 7.0 MB**: Prompts user with an explicit confirmation dialog (`CompressConfirmModal.tsx`) detailing compression trade-offs before proceeding.
- **Backend Stream Compressor**: Secondary compression pass in `compressorService.js` for safety and user-friendly error formatting.

### 🛡️ Defense-in-Depth Cryptography & Anti-Ghost Session Shield
- **Proactive JWT Freshness**: Client-side `isJwtExpired(token)` validation with a 5-second clock skew buffer checks tokens on startup, window focus, tab visibility, and 30-second intervals.
- **Global Reactive 401 Interceptor**: Wrapped in `apiFetch()`. If a session expires, it immediately purges local caches, sets `logged_out = '1'`, and pops open the Auth modal, preventing ghost sessions and invisible data glitches.
- **Backend 401 Rejection**: In `auth.js`, expired or corrupted tokens are rejected immediately with HTTP 401 rather than degrading into guest mode.
- **Timing-Safe Auth**: Native `crypto.scryptSync` password hashing and HMAC-SHA256 JWT tokens verified via `crypto.timingSafeEqual`.
- **Dual-Layer At-Rest Encryption**: Client portal credentials in the database are encrypted with AES-256-GCM (`enc:v1:<iv>:<tag>:<ciphertext>`) using a decoupled key (`.portal_key`). In the browser, credentials in `localStorage` are encrypted using the Web Crypto API (PBKDF2 + AES-256-GCM).
- **100% Parameterized SQL**: Zero dynamic SQL concatenation across SQLite and Turso.
- **Jailed Path Traversal Defenses**: Strictly validates document file paths to prevent LFI attacks.

### 🧠 DSA & Technical Interview Preparation Roadmap
- **12 Comprehensive Topic Tracks**: Arrays, Two Pointers, Sliding Window, Trees, Graphs, Dynamic Programming, and more.
- **Spaced Repetition & Progress**: Tracks confidence levels, revision intervals, and completed problem counts with instant SQLite synchronization.

### 📚 Daily Learnings & Focus Gamification
- **Study Journal**: Record daily technical concepts, code snippets, and reference URLs.
- **Low-Latency Pomodoro Timer**: 25m work / 5m break sprints. State ticks in volatile memory with zero synchronous disk thrashing.
- **Activity Heatmap**: GitHub-style activity heatmaps visualizing daily application and study consistency.

### 💾 Dual Storage Engine: Local Storage vs 1-Click Google Drive
- **100% Privacy by Default**: Run completely offline with local SQLite storage.
- **Custom Secondary Drive Support**: Save resumes and documents to any drive or folder (e.g. `D:\CareerDocs` or `E:\`).
- **1-Click Google Drive Cloud Sync**: Seamlessly mirror documents to your personal Google Drive for cloud backup and multi-device access.

### 🔄 Multi-Tenant Offline Sync Engine
- **Account-Scoped Queue**: Mutations queue under `job_tracker_mutation_queue_<uid>` preventing cross-tenant bleed on shared PCs.
- **Optimistic ID Translation**: Client-generated temporary IDs (`temp-app-*`) are mapped to server auto-increments upon sync replay (`job_tracker_id_map`).
- **Concurrency Guard**: Replay stampedes during network flapping are blocked via mutex locking.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technologies | Key Optimizations |
| :--- | :--- | :--- |
| **Desktop Shell** | [Tauri v2](https://tauri.app/) (Rust 2024, WebView2 / WKWebView / WebKitGTK) | Cross-platform Windows, macOS & Linux builds, offline local SQLite, custom storage folder picker |
| **Frontend SPA** | [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) (Strict), [Vite 6](https://vitejs.dev/) | Componentized feature modules, lazy-loaded routes & modals, 4 domain contexts, Web Audio sound presets |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/) | Obsidian dark & light themes, `Plus Jakarta Sans`, `RubberSegment` & `TrackseyLoader` |
| **Backend API** | Node.js >=22, Express 5 | RFC 7807 error envelopes, strict CORS, HSTS, `trust proxy = 1`, scoped JSON limits |
| **Database** | SQLite 3 (WAL mode) / [Turso Edge LibSQL](https://turso.tech/) | `busy_timeout=5000ms`, `synchronous=NORMAL`, 64 MB memory cache, composite indexes (`idx_apps_user_order`, `idx_apps_user_pos`, `idx_learn_user_date`) |
| **Security & Auth** | JWT HMAC-SHA256, scrypt, AES-256-GCM | Proactive token freshness detection, automatic 401 logout protection, decoupled credential keys |

---

## 🚀 Developer Quick Start

### 1. Prerequisites
- **Node.js >= 22.x** & **npm**
- **Rust & Cargo** (only required if building the Tauri desktop app from source)

### 2. Installation
```bash
git clone https://github.com/varunchandra10/job_kanban_board.git
cd kanban_board
npm --prefix board_website/frontend install
npm --prefix board_website/backend install
```

### 3. Running in Development
```bash
# Start backend server (port 5000)
cd board_website/backend
npm start

# In a separate terminal, start frontend dev server (port 5173)
cd board_website/frontend
npm run dev
```

### 4. Running the Automated Test Suite
```bash
node board_website/backend/tests/run_all_tests.js
```
*Executes all 37 unit and regression test suites with 100% pass verification.*

### 5. Compiling Desktop Executables (`install_apps/`)
To rebuild the frontend, embed it into the Tauri release binary, and package the installer into `install_apps/`:
```bash
npm run build:desktop
```
This single command automatically updates:
- `install_apps/Job-Tracker-Setup.exe`
- `install_apps/JobTracker.exe`
- `install_apps/Job-Tracker-Windows.zip`

---

## 📖 Documentation Index

- **[Architecture & Security Guide](docs/ARCHITECTURE.md)**: System topology, context breakdown, database pragmas, and cryptographic models.
- **[Installation Manual](docs/INSTALLATION.md)**: Setup guides for Windows desktop, local dev servers, and cloud deployments.
- **[Desktop User Guide](docs/DESKTOP_GUIDE.md)**: Windows shortcuts, offline mode, custom folder paths, and Google Drive mirroring.
- **[Full-Stack SDE Assessment Report](brain/fullstack_sde_hardening_assessment_report.md)**: Production readiness audit and performance benchmarks.
- **[Changelog](CHANGELOG.md)**: Complete version history and release notes.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
