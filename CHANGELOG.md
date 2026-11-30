# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.5.0] - 2026-11-30

### 🚀 Performance Optimization, Tiered PDF Compression & Auth Freshness Hardening

#### Added
- **Tiered PDF Compression & Upload Guardian (`pdfCompressor.ts` & `compressorService.js`)**:
  - Implemented dynamic client-side PDF and image compressor using `pdf-lib` and HTML5 Canvas downsampling.
  - Tiered threshold policy engineered specifically for Vercel's 4.5 MB serverless limit:
    - Files `< 4.5 MB`: Sent directly without compression.
    - Files `4.5 MB – 7.0 MB`: Automatically compressed client-side to `< 4.5 MB` with real-time UI toast notifications.
    - Files `> 7.0 MB`: Prompts user with an explicit confirmation dialog modal (`CompressConfirmModal.tsx`) detailing compression trade-offs before proceeding.
  - Backend PDF compression pass in `compressorService.js` and user-friendly error envelope messaging in `errorHandler.js` for HTTP 413.
- **Proactive JWT Freshness & Centralized 401 Auto-Logout (`token.ts` & `api.ts`)**:
  - Created client-side JWT expiration parser (`isJwtExpired`) with a 5-second clock skew tolerance buffer.
  - Proactive session verification runs on initial app boot, window focus, tab visibility transitions, and on a 30-second interval.
  - Wrapped all API calls in `apiFetch()` with an automatic 401 interceptor that dispatches an `'auth:expired'` event, wipes cached user state, sets `logged_out = '1'`, and pops open the Auth modal.
  - Prevents the ghost-session glitch where expired tokens previously degraded to guest mode and returned empty arrays as HTTP 200, causing cards to disappear from view.
  - Added automated test suite `test_token_expiration_auto_logout.js`.
- **Heavy Modal Code-Splitting in `AppLayout.tsx`**:
  - Converted `ApplicationModal`, `FollowUpModal`, `LearningModal`, `AllItemsListModal`, and `JobClipperModal` to `React.lazy()` with `<Suspense fallback={null}>` wrappers.
  - Slashed entry chunk from **302 kB down to 206 kB (-33%)**.
- **Composite Database Indexing (`db.js`)**:
  - Created composite performance indexes: `idx_apps_user_order` (`user_id, stage, position`), `idx_apps_user_pos` (`user_id, position`), and `idx_learn_user_date` (`user_id, date_logged`).
- **Batch Parameterized SQL Reordering in `move()`**:
  - Replaced iterative sequential updates with consolidated parameterized `CASE` query, reducing cross-stage moves from 30–60 roundtrips to 2 queries.
- **Reverse Proxy IP Forwarding (`app.js`)**:
  - Enabled `app.set('trust proxy', 1)` in production so `req.ip` correctly resolves client IPs forwarded by Vercel edge routers.
- **Scoped JSON Body Parser**:
  - Set Express JSON body limit to 2 MB globally with 50 MB dedicated specifically to `/api/versions/:id`.
- **Desktop Base URL Resolution**:
  - In Tauri desktop mode, defaults `SERVER_BASE` immediately to `http://127.0.0.1:3000` to prevent initial requests leaking to production cloud URLs.
- **Desktop Distribution Packaging Refresh**:
  - Recompiled Tauri release core `app.exe` (36.5 MB) and 1-click installer `Job-Tracker-Setup.exe` (35.1 MB) in `install_apps/`.
  - Formatted `install_apps/Uninstall-Job-Tracker.bat` with proper CRLF multi-line execution.
  - Regenerated clean portable distribution package `install_apps/Job-Tracker-Windows.zip` (25.09 MB).

#### Fixed
- **Optimistic In-Flight Application Disappearance**:
  - Preserved temporary optimistic cards (IDs >= 1,000,000,000) during background re-fetch and focus synchronizations.
- **Window Focus Storms**:
  - Throttled window focus sync in `AppContext.tsx` to 30 seconds unless mutations are pending.
- **In-Memory Context Purge on Logout**:
  - Cleanly reset `applications`, `learnings`, `dsaProgress`, `profile`, and `gamification` state when `isAuthenticated` becomes `false`.

---

## [0.4.0] - 2026-11-16

### 🛡️ Full-Stack Enterprise Hardening, Performance & Strict Type Safety

#### Added
- **Route-Level Code Splitting & Vendor Chunking**:
  - Split all 10 page components in `App.tsx` via `React.lazy()` with `<Suspense>` boundaries.
  - Slashed initial JavaScript load bundle from **929 kB down to 318 kB (-66%)**.
  - Isolated public recruiter portfolio route (`/u/:slug`), downloading in a lightweight **~31 kB** standalone chunk.
- **Strict TypeScript Enforcement**:
  - Enabled `"strict": true` across the entire frontend SPA (`tsconfig.app.json`), resolving all implicit `any` types and enforcing compile-time null safety with 0 errors.
- **Account-Scoped Offline Mutation Queue (`offlineSync.ts`)**:
  - Partitioned mutation queues by authenticated user ID (`job_tracker_mutation_queue_<uid>`), preventing cross-tenant leakage on shared devices.
  - Implemented optimistic ID translation map (`job_tracker_id_map`) that seamlessly reconciles temporary client IDs with server database auto-increments upon reconnect.
  - Added mutex locking to prevent sync replay stampedes during network flapping.
- **4-Domain Context Decomposition**:
  - Decomposed the monolithic 1,508-line `AppContext` into 4 cohesive, memoized domain providers: `AuthContext`, `ApplicationsContext`, `LearningsContext`, and `UIContext`.
  - Retained a backward-compatible umbrella provider export (`useApp()`).
- **Comprehensive Cryptographic Defenses**:
  - Native password hashing via `crypto.scryptSync` with unique salts ($N=16384, r=8, p=1$).
  - Constant-time verification for passwords and JWT HMAC-SHA256 signatures using `crypto.timingSafeEqual` against timing side-channel attacks.
  - Dual-layer at-rest encryption: AES-256-GCM database credentials backed by a decoupled `.portal_key` file (immune to JWT secret rotation), paired with browser-side Web Crypto API (PBKDF2 + AES-256-GCM) in `localStorage`.
- **Automated Master Test Runner**:
  - Implemented `run_all_tests.js` executing **36 automated unit & regression test suites** across security, WAL mode, transactional moves, and bundle budgets (100% pass rate in ~21s).
- **Automated Desktop Packaging Pipeline**:
  - Created `package-install-apps.js` and `npm run build:desktop` to automate the entire frontend build &rarr; Tauri release &rarr; installer packaging flow into `install_apps/`.

#### Fixed & Optimized
- **$O(\text{Days} \times N) \rightarrow O(N)$ Calendar Pre-indexing**:
  - Eliminated linear array filter iterations inside the month JSX render loop in `CalendarView.tsx`, using single-pass hash bucket mapping.
- **Pomodoro 2 Hz Disk Thrashing Elimination**:
  - Removed 120 writes/minute synchronous `localStorage.setItem` calls during active focus sprints. Timer ticks in volatile memory and commits exclusively on state transitions.
- **Exact Drag-and-Drop Dual-Column Reordering**:
  - Connected `KanbanColumn.tsx` to the backend transactional move endpoint (`/api/applications/:id/move`), executing dual-column position shifts in an `IMMEDIATE` transaction.
- **Centralized Date & Duplicate Resume Utilities**:
  - Centralized date formatting in `dateUtils.ts` and extracted Google Drive duplicate detection into `useResumeDuplicateCheck.tsx`.

---

## [0.3.0] - 2026-10-28

### 🌟 Dual Storage Engine, Single Standalone Installer & Authentication Parity

#### Added
- **Dual Storage Engine (`LOCAL_STORAGE` & `G_DRIVE`)**:
  - Added user profile storage pill toggle switch with interactive confirmation guard modal (`StorageSwitchModal`).
  - Intelligent environment defaults: Desktop `.exe` defaults to `LOCAL_STORAGE` (local database / PC disk); Web application defaults to `G_DRIVE` (1-Click Google Drive).
  - Mobile-responsive flow supporting native iOS Safari and Android Chrome *Files / Downloads* storage.
- **Standalone Single Windows Installer**:
  - Replaced legacy `.msi` and multi-file builds with a single unified installer [`Job-Tracker-Setup.exe`](install_apps/Job-Tracker-Setup.exe).
  - Embedded Windows PE resource metadata (Product Name: *Job Tracker*, Company: *Job Tracker*, Version: *1.0.0.0*, Copyright: *Copyright © 2026 Job Tracker*, and high-res application icon).
- **Database-Backed OAuth Desktop Flow**:
  - Implemented `pending_desktop_auth` database persistence for Google OAuth handoffs across serverless cloud lambdas.
  - Added Windows protocol handler (`jobtracker://`) in the installer for auto-focusing the desktop app post-login.
- **Prominent Installation Buttons**:
  - Replaced small markdown links in README and docs with high-visibility, 1-click Windows installer badges and action buttons.

#### Fixed
- **Form Input Wipe Bug**:
  - Resolved issue where uploading a resume or cover letter wiped out entered company, role, or documents on window focus / file picker closing via strict `prevOpenRef` transition guards.
- **Dynamic Profile Identity**:
  - Removed hardcoded "Varun Chandra" / "VC" default fallbacks. The profile dynamically inherits the logged-in user's name and generates custom avatar initials.
- **Streamlined 1-Click Google Drive Setup**:
  - Completely stripped out obsolete Google Service Account emails (`job-tracker-storage@...`) and manual folder ID inputs in favor of pure 1-click direct Google OAuth.

---

## [0.2.0] - 2026-10-24

### 🚀 Desktop Application Release (Tauri v2 + Rust)

This release delivers the first official native desktop application for Job Tracker, powered by **Tauri v2**, **Rust**, and an embedded **Node.js + SQLite** local engine.

#### Added
- **Native Toolchain & Auto-Detection**:
  - Implemented `scripts/desktop-env.js` to automatically detect Visual Studio C++ Build Tools and Windows SDK via `vswhere.exe`, injecting MSVC `link.exe` into the build environment.
  - Added cross-platform developer scripts: `npm run desktop:dev` and `npm run build:tauri`.
- **Security & Capabilities**:
  - Configured strict Content Security Policy (`CSP`), enabled `freezePrototype`, and removed all dangerous remote execution permissions.
  - Declarative capability-based permissions model configured in `src-tauri/capabilities/default.json`.
- **Front-end MPA Build Pipeline**:
  - Added Vite `8.x` bundler (`vite.config.mjs`) with multi-page entrypoints (`index.html`, `board.html`, `learnings.html`, `profile.html`) targeting `src-tauri/dist`.
  - Added automatic minification and asset hashing for offline desktop distribution.
- **Native IPC Commands**:
  - `export_csv`: Native OS file-save dialog for seamless CSV export.
  - `save_file_from_bytes`: Dialog-driven file saver for database backups.
  - `get_app_data_path` & `open_data_folder`: Resolves and launches Windows File Explorer at the per-user data directory.
  - `open_log_folder` & `get_log_dir`: Quick access to diagnostic logs.
  - `toggle_devtools`: Toggles embedded Chromium/WebView2 developer tools.
  - `check_for_updates`: Checks GitHub Releases for new updates with release notes.
  - `show_fatal_error`: Displays native modal dialog on unrecoverable errors.
- **Per-User Local Storage**:
  - Relocated desktop databases (`tracker.db`), documents (`uploads/`), and snapshots (`backups/`) to `%APPDATA%\JobTracker\`.
  - Seeded clean template database (`backend/src/database/tracker.template.db`) for fresh user installations.
- **System Tray & Window Menus**:
  - Persistent system tray icon with left-click toggle (show/hide) and right-click menu (**Show Window**, **Hide to Tray**, **Open Data Folder**, **Open Log Folder**, **Quit**).
  - Native window application menu with accelerators (`CmdOrCtrl+Q`, `CmdOrCtrl+R`, `CmdOrCtrl+Shift+I`).
  - Close-to-tray window management: closing the main window minimizes to tray without terminating active background processes.
- **Auto-Updater with Cryptographic Signing**:
  - Integrated `tauri-plugin-updater` checking `https://github.com/varunchandra10/job_kanban_board/releases/latest/download/latest.json`.
  - Configured Minisign key generation and automated artifact signing producing `.sig` verification files.
  - In-app "Check for Updates" UI button in Profile view and `Help → Check for Updates...` menu.
- **Diagnostics & Rotating File Logs**:
  - Enabled `tauri-plugin-log` with 5-generation file rotation capped at `2 MB` stored in `%LOCALAPPDATA%\com.jobtracker.desktop\logs\jobtracker.log`.
  - Global `Ctrl+Shift+I` and `F12` shortcuts for instant DevTools inspection.
  - Emergency dialog crash handler in `main.rs` displaying diagnostic error details if application startup fails.
- **Installer Bundles**:
  - NSIS lightweight setup installer (~3.4 MB) configured for per-user installation (`installMode: currentUser`).
  - Windows MSI enterprise installer (~4.9 MB).

---

## [0.1.0] - 2026-10-05

### Initial Web Release

- **Kanban Pipeline**: Multi-stage hiring board (`Applied`, `Interviewing`, `Offer`, `Rejected`, `Bookmarked`) with drag-and-drop.
- **Daily Learnings**: Study log tracking, subject tags, notes, and duration counters.
- **Focus Streak Engine**: Automated streak calculation with streak freeze protection and XP progression tiers.
- **Activity Matrix**: Dual-axis monthly calendar heatmaps for applications and study logs.
- **Cloud Storage**: Google Drive API integration via Service Account for resume and document cloud archiving.
- **Authentication**: Google Identity Services OAuth 2.0 and custom PIN email authentication with SQL multi-tenant isolation.
