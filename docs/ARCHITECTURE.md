# 🏗️ Job Tracker Architecture Documentation

This document outlines the high-level system architecture, component relationships, data flow, low-latency engineering, and security isolation models for **Job Tracker**.

---

## 1. System Topology & Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Interfaces"]
        WEB["🌐 Web Browser (Mobile & Desktop)"]
        DESK["💻 Native Desktop Shell (Tauri v2 + Rust)"]
    end

    subgraph Frontend ["Frontend App (React 19 + TypeScript Strict + Vite)"]
        subgraph Context_Layer ["4 Decomposed Domain Contexts"]
            AUTH_CTX["🔑 AuthContext (Session, JWT)"]
            APP_CTX["📋 ApplicationsContext (CRUD, Drag-and-Drop)"]
            LEARN_CTX["📚 LearningsContext (Journal, DSA Tracks)"]
            UI_CTX["🎨 UIContext (Modals, Toasts, Filters)"]
        end
        SYNC["🔄 Offline Mutation Queue (Account Scoped, Mutex Locked)"]
        CRYPTO_CLIENT["🛡️ Web Crypto API (PBKDF2 + AES-256-GCM)"]
    end

    subgraph Backend ["Backend API (Node.js & Express 5)"]
        MW_PIPE["🛡️ Middleware (HSTS, Strict CORS, X-Request-ID, RFC 7807)"]
        AUTH_SVC["🔒 Auth Service (scryptSync, timingSafeEqual)"]
        API_ROUTER["💼 Controllers (Applications, Learnings, DSA, Documents)"]
        CRYPTO_SVC["🔐 AES-256-GCM Svc (Decoupled .portal_key)"]
        STORAGE_SVC["📂 Storage Service (Jailed SafePath Resolution)"]
    end

    subgraph Persistence ["Persistence Layer"]
        SQLITE_LOCAL[("💾 SQLite 3 WAL Mode (busy_timeout=5s, Cache=64MB)")]
        TURSO_CLOUD[("☁️ Turso Edge LibSQL (Multi-Region Replica)")]
        GDRIVE["☁️ Google Drive v3 API (1-Click OAuth)"]
        FS_LOCAL["📁 Safe Local Filesystem Storage"]
    end

    WEB -->|"HTTPS / REST"| Context_Layer
    DESK -->|"Tauri Core IPC"| Context_Layer
    Context_Layer --> SYNC
    Context_Layer --> CRYPTO_CLIENT
    SYNC -->|"Authorized HTTP Calls"| MW_PIPE
    MW_PIPE --> AUTH_SVC
    AUTH_SVC --> API_ROUTER
    API_ROUTER --> CRYPTO_SVC
    API_ROUTER --> STORAGE_SVC

    API_ROUTER -->|"Local Mode"| SQLITE_LOCAL
    API_ROUTER -.->|"Cloud Edge Mode"| TURSO_CLOUD
    STORAGE_SVC -->|"Local Storage"| FS_LOCAL
    STORAGE_SVC -.->|"Cloud Storage"| GDRIVE
```

---

## 2. Authentication & Cryptographic Integrity Flow

Job Tracker enforces timing-safe, zero-knowledge authentication and multi-layered credential encryption:

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Client
    participant UI as Frontend App
    participant Auth as Auth Controller
    participant Crypto as Crypto Service
    participant DB as SQLite / Turso

    alt Google OAuth 2.0 Login
        User->>UI: Click "Continue with Google"
        UI->>User: Display Google Identity Services popup
        User->>UI: Select Google Account & Consent
        UI->>Auth: POST /api/auth/google { credentialToken }
        Auth->>Auth: Verify JWT signature with Google APIs
        Auth->>DB: Query or Upsert User (Google ID, Email, Name)
        Auth-->>UI: Return Signed Session JWT
    else Email & Password Login
        User->>UI: Enter Email & Password
        UI->>Auth: POST /api/auth/login { email, password }
        Auth->>Auth: Derive scrypt hash (N=16384, r=8, p=1)
        Auth->>Auth: crypto.timingSafeEqual(computed, storedHash)
        Auth-->>UI: Return Signed Session JWT
    end

    Note over UI: Store Session JWT in memory & account-scoped storage
    User->>UI: Save Application with Portal Password
    UI->>UI: Web Crypto API encrypts password in localStorage
    UI->>Auth: POST /api/applications (Authorization: Bearer <token>)
    Auth->>Crypto: encryptPortalPassword(plainPassword)
    Note over Crypto: Encrypt via AES-256-GCM using persistent .portal_key
    Crypto-->>Auth: enc:v1:iv:tag:ciphertext
    Auth->>DB: INSERT INTO applications (user_id, portal_password, ...)
    DB-->>Auth: Stored encrypted at rest
    Auth-->>UI: 201 Created
```

---

## 3. Atomic Transactional Drag-and-Drop Reordering

When a card is moved across or within Kanban stages, an atomic SQL transaction shifts positions in both source and destination columns using consolidated batch parameterized `CASE` statements:

```mermaid
sequenceDiagram
    autonumber
    actor User as User Drag Action
    participant UI as KanbanColumn Component
    participant Ctx as ApplicationsContext
    participant API as /api/applications/:id/move
    participant DB as SQLite Engine

    User->>UI: Drops card before Card K in Stage "Interviewing"
    UI->>Ctx: moveApplication(id, stage, beforeId)
    Note over Ctx: Optimistic Update: Instant UI state reorder
    Ctx->>API: POST /api/applications/:id/move { stage, before }
    API->>DB: BEGIN IMMEDIATE TRANSACTION
    Note over DB: Target Column Batch: UPDATE applications SET position = CASE id WHEN ? THEN ? ... END WHERE id IN (?, ...)
    Note over DB: Source Column Batch: UPDATE applications SET position = CASE id WHEN ? THEN ? ... END WHERE id IN (?, ...)
    Note over DB: Target Card: UPDATE applications SET stage = ?, position = ? WHERE id = ?
    DB-->>API: COMMIT
    API-->>Ctx: 200 OK { success: true }
```

By replacing sequential iterative updates with parameterized `CASE` statements, cross-stage moves execute in 2 statements instead of 30–60 sequential network queries, reducing latency on remote Turso connections from ~2.2s to <80ms.

---

## 4. Frontend State Architecture & Decomposition

The frontend eliminates monolithic God-Context re-renders by partitioning state into 4 domain providers:

1. **`AuthContext.tsx`:** Manages identity, JWT token storage, login/logout, proactive token expiration checks, and 401 session purge event handling.
2. **`ApplicationsContext.tsx`:** Manages application cards, Kanban stages, atomic moves, bookmarks, and optimistic mutations. Automatically resets in-memory cards on session expiration.
3. **`LearningsContext.tsx`:** Manages daily technical study logs, DSA 12-topic roadmaps, flashcard intervals, and category filters. Automatically resets in-memory logs on session expiration.
4. **`UIContext.tsx`:** Controls active modal visibility, themes (light/dark), toast alerts, and search queries.

A backward-compatible umbrella provider (`AppContext.tsx`) re-exports `useApp()`, delegating seamlessly to each sub-context without breaking legacy consumers.

### 4.1 Anti-Ghost Session & Token Freshness Shield
- **Proactive Validation (`token.ts`):** Client-side `isJwtExpired(token)` with a 5-second buffer validates JWT payloads on startup, tab focus, visibility change, and every 30 seconds.
- **Reactive 401 Interception (`api.ts`):** `apiFetch()` intercepts any 401 responses on authenticated routes, purges localStorage caches, sets `logged_out = '1'`, and broadcasts an `'auth:expired'` event that pops open the login modal.
- **Backend 401 Enforcement (`auth.js`):** Expired or malformed tokens are immediately rejected with HTTP 401 instead of degrading into guest mode, preventing the bug where empty server data overwrote user cards.

---

## 5. Low-Latency Performance Optimizations

### 5.1 Route-Level & Modal-Level Code Splitting
- All 10 page views (`ApplicationsPage`, `LearningsPage`, `DsaPracticePage`, `CareerProfile`, `PublicPortfolioPage`) and heavy modals (`ApplicationModal`, `FollowUpModal`, `LearningModal`, `AllItemsListModal`, `JobClipperModal`) are lazy-loaded via `React.lazy()` with `<Suspense>` boundaries.
- Minified initial load bundle slashed from **929 kB down to 206 kB (-78%)**.
- Public recruiter portfolio (`/u/:slug`) loads in a lightweight **~31 kB** standalone chunk.

### 5.2 Component Memoization (`ApplicationCard.tsx`)
- Wrapped in `React.memo` with strict prop comparators (`id`, `stage`, `position`, `is_bookmarked`, `company`, `role`, `deadline`).
- Dragging a card re-renders strictly the dragged card and target slot rather than cascading re-renders across all 50+ board cards.

### 5.3 Tiered PDF Compression Engine (`pdfCompressor.ts` & `compressorService.js`)
- Enforces strict compliance with Vercel's 4.5 MB serverless upload ceiling:
  - Files `< 4.5 MB`: Direct upload.
  - Files `4.5 MB – 7.0 MB`: Automatic client-side canvas/pdf-lib optimization to `< 4.5 MB` with live toast status.
  - Files `> 7.0 MB`: Explicit user prompt modal (`CompressConfirmModal.tsx`) detailing compression trade-offs before proceeding.

### 5.4 SQLite WAL Engine Tuning & Composite Indexing
The database in [backend/db.js](../board_website/backend/src/database/db.js) operates under tuned high-throughput pragmas and composite indexes:
- `journal_mode = WAL`: Concurrent non-blocking reads and writes.
- `busy_timeout = 5000`: 5-second automatic wait eliminates `SQLITE_BUSY` errors during disk contention.
- `synchronous = NORMAL`: Minimizes disk fsync overhead while guaranteeing ACID durability in WAL mode.
- `cache_size = -64000`: 64 MB in-memory page cache for hot query rows and B-tree index traversal.
- **Composite Indexes**:
  - `idx_apps_user_order (user_id, stage, position)`
  - `idx_apps_user_pos (user_id, position)`
  - `idx_learn_user_date (user_id, date_logged)`

### 5.5 Client Algorithmic Efficiency
- **Calendar Hash Map:** Replaced $O(\text{Days} \times N)$ linear scan filters inside the month render loop with an $O(N)$ single-pass hash bucket mapping.
- **Pomodoro Disk Thrashing:** Removed 2 Hz synchronous `localStorage.setItem` calls during active ticking, keeping timer increments in volatile memory and persisting exclusively on state transitions.
- **Window Focus Sync Throttling:** Throttled window focus synchronization to 30 seconds to prevent unnecessary API storms.

---

## 6. Security Guarantees & Defense-in-Depth

| Vulnerability Vector | Defense Mechanism | Implementation File |
| :--- | :--- | :--- |
| **Timing Attacks** | `crypto.timingSafeEqual` on password hashes and JWT signatures | `passwordService.js`, `jwtService.js` |
| **Ghost Sessions / Data Wipes** | Proactive JWT expiration parsing + backend 401 on expired tokens + global `apiFetch` session purge | `token.ts`, `auth.js`, `api.ts`, `AuthContext.tsx` |
| **Reverse Proxy IP Spoofing** | Express `trust proxy = 1` enables accurate client IP resolution behind Vercel edge routers | `app.js` |
| **Large Payload Attacks** | Scoped JSON body parser: 2 MB globally, 50 MB on `/api/versions/:id` | `app.js`, `settings.js` |
| **Upload Payload Overflow** | Tiered client-side and backend PDF compression under Vercel's 4.5 MB serverless limit | `pdfCompressor.ts`, `compressorService.js` |
| **SQL Injection** | 100% parameterized query bindings (`better-sqlite3` and `@libsql/client`) | `db.js`, all controllers |
| **IDOR / Tenant Bleed** | Mandatory `user_id = ?` scoping on all reads, updates, and deletes | All controllers |
| **Path Traversal / LFI** | `resolveSafePath()` normalizes paths and enforces root jail confinement | `storageService.js` |
| **Credential Harvesting** | AES-256-GCM in DB (`.portal_key`) + Web Crypto API in `localStorage` | `cryptoService.js`, `security.ts` |
| **Process Injection** | Host OS application launching (`rundll32`, `open`) barred in cloud deployments | `documentsController.js` |
| **XSS & Sniffing** | Strict CSP, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` | `app.js` |
