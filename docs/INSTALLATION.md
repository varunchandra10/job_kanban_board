# 🚀 Tracksey Installation & Setup Guide

Welcome to the **Tracksey** installation manual. Choose your preferred installation target below:

---

## ⚡ Quick Navigation

| Target | Who Is This For? | How to Install |
| :--- | :--- | :--- |
| **💻 Desktop App (Win · Mac · Linux)** | Regular Users | [Download & Install](#1-desktop-app-installation-windows--macos--linux) |
| **🌐 Local Web Server** | Developers / Self-Hosters | [Run Locally with Node.js](#2-local-web-application-setup) |
| **☁️ Cloud Deployment** | Cloud Hosting | [Deploy to Vercel](#3-cloud-deployment-vercel) |
| **🛠️ Compile from Source** | Developers / Contributors | [Build Tauri App from Source](#4-building-the-desktop-app-from-source) |

---

## 1. Desktop App Installation (Windows · macOS · Linux)

The desktop edition is a lightweight, privacy-focused native application powered by Tauri v2 with an embedded local SQLite database and dual storage engine.

### Windows
- **Option A: 1-Click Installer ([`Job-Tracker-Setup.exe`](https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Setup.exe))** — Installs Tracksey, adds Start Menu and Desktop shortcuts, and registers `jobtracker://`.
- **Option B: Portable ZIP ([`Job-Tracker-Windows.zip`](https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Windows.zip)) / [`JobTracker.exe`](https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/JobTracker.exe)** — Extract and run directly without installation.
- *SmartScreen note:* If Windows displays *"Windows protected your PC"*, click **More info** &rarr; **Run anyway**.

### macOS (Intel & Apple Silicon)
1. Download the `.dmg` installer (`x86_64` or `aarch64`) from [**GitHub Releases**](https://github.com/varunchandra10/job_kanban_board/releases/latest).
2. Drag **Tracksey** into **Applications**.
3. *Gatekeeper note:* On first launch for unsigned builds, **Right-click → Open** (or run `xattr -cr /Applications/Tracksey.app`).

### Linux / Ubuntu
1. Download the `.deb` or `.AppImage` package from [**GitHub Releases**](https://github.com/varunchandra10/job_kanban_board/releases/latest).
2. Install `.deb` via `sudo apt install ./Tracksey_*.deb` or run the `.AppImage` (`chmod +x *.AppImage`).

> 🔒 **Privacy Guarantee & Custom Local Storage**:
> All applications and database records are kept privately on your computer. You can customize your document storage path to any directory or secondary drive via **"Change / Browse"** in any application modal, or mirror documents to Google Drive in one click.

---

## 2. Local Web Application Setup

Run the full-stack web application locally in your browser.

### Prerequisites
- [Node.js](https://nodejs.org/) v22.0.0 or higher
- Git

### Step-by-Step Setup
1. **Clone the repository**:
   ```bash
   git clone https://github.com/varunchandra10/job_kanban_board.git
   cd job_kanban_board
   ```

2. **Install dependencies**:
   ```bash
   npm --prefix board_website/frontend install
   npm --prefix board_website/backend install
   ```

3. **Start Development Servers**:
   ```bash
   # Terminal 1: Backend API (port 5000)
   cd board_website/backend
   npm start

   # Terminal 2: Frontend SPA (port 5173)
   cd board_website/frontend
   npm run dev
   ```
   * Frontend: `http://localhost:5173`
   * Backend API: `http://localhost:5000`

4. **Run the Full Test Suite**:
   ```bash
   node board_website/backend/tests/run_all_tests.js
   ```
   *Executes all 37 automated unit & regression suites verifying auth, SQLite WAL mode, bundle budgets, and strict types.*

---

## 3. Cloud Deployment (Vercel)

The web edition is optimized for serverless edge deployment on Vercel:

1. Push your repository to GitHub.
2. Import the project in your Vercel Dashboard.
3. Configure the following Environment Variables:
   - `TURSO_DATABASE_URL`: Your Turso Edge Database URL (`libsql://...`)
   - `TURSO_AUTH_TOKEN`: Your Turso Auth Token
   - `JWT_SECRET`: Random 64-character secret
   - `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID
   - `GOOGLE_CLIENT_SECRET`: Your Google OAuth Client Secret
4. Deploy! Vercel automatically runs the frontend build and serves backend routes via serverless functions.

> 💡 **Vercel 4.5 MB Serverless Upload Limit**:
> Vercel functions enforce a strict 4.5 MB request body limit. Job Tracker includes an integrated tiered compression guardian (`pdfCompressor.ts` via Canvas and `pdf-lib`) that automatically optimizes PDFs between 4.5 MB and 7 MB to `< 4.5 MB`, and prompts with a confirmation modal for files `> 7 MB`, guaranteeing seamless uploads without HTTP 413 errors.

---

## 4. Building the Desktop App from Source

To compile your own standalone Windows desktop installer:

### Prerequisites
- [Rust & Cargo](https://rustup.rs/) (stable toolchain)
- Platform C++/WebView toolchain (Visual Studio Build Tools on Windows; Xcode CLT on macOS; `libwebkit2gtk-4.1-dev` on Ubuntu/Linux)
- Node.js (v22+)

### One-Command Desktop Build (Windows)
From the workspace root, run:
```bash
npm run build:desktop
```
This automated pipeline:
1. Compiles the React 18 frontend with strict type checking and route code-splitting.
2. Synchronizes static build assets into `desktop_app/src-tauri/dist/`.
3. Compiles the native Rust binary via `cargo build --release`.
4. Packages and outputs the fresh binaries directly into `install_apps/`.

On macOS or Linux, run `npm run build:web` followed by `npm run tauri build` to generate `.dmg` / `.app` or `.deb` / `.AppImage` bundles.
