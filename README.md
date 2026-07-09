# SolarCycle AI – Intelligent Solar Asset Lifecycle & Circular Economy Platform

SolarCycle AI is a production-quality, full-stack enterprise SaaS application designed to optimize end-of-life solar module diagnostics, predict remaining useful life (RUL), generate actionable circular economy recommendations, and link asset owners to certified material reclamation centers.

Aligned directly with the **United Nations Sustainable Development Goals (SDG 7, 12, 13)**, the platform solves a massive looming climate threat: managing millions of solar panels approaching end-of-life.

---

## 🚀 Key Architectural Features
1. **Gemini AI Recommendation Engine**: Employs Google Gemini-2.5-Flash to conduct deep physical, mechanical, and electrical audits, returning structured JSON lifespans and recommended actions with an advanced, robust procedural physics engine fallback.
2. **Unified Full-Stack Express + React Architecture**: Built entirely in high-performance TypeScript. Serves both API endpoints and the modular React SPA on a single container port, featuring integrated Vite middleware in development and static asset routing in production.
3. **Persisted File-Based DB Engine**: Implements a high-reliability, transaction-safe, file-based JSON repository in `./data/solarcycle_db.json`, pre-seeded with rich data and fully supporting CRUD queries, search indexes, and relational lookups.
4. **Bespoke Animated SVG Charts**: Eliminates bulky and brittle client-side canvas dependencies. Custom line charts, bar graphs, and score gauges render natively with Tailwind, maintaining fluid responsiveness and full high-resolution vector print support.
5. **Print-Ready Sustainability Reports**: Features print stylesheets optimized for browser-based PDF generation via native margins, custom page breaks, and landscape layouts.

---

## 📂 Project Directory Structure
```
├── data/
│   └── solarcycle_db.json      # Pre-seeded local transaction-safe database
├── src/
│   ├── components/
│   │   ├── CustomCharts.tsx    # Native SVG-based line, bar, donut, and score meters
│   │   ├── Footer.tsx          # SDG compliant, term linked footer
│   │   ├── Navbar.tsx          # Responsive, role-based navigation bar
│   │   └── Toast.tsx           # Global event-driven slide-in notifications
│   ├── pages/
│   │   ├── Landing.tsx         # High-polish market entry with crisis stats
│   │   ├── Auth.tsx            # Secure Register & Sign In with organization filters
│   │   ├── AssessForm.tsx      # 3-step physical & electrical diagnosis wizard
│   │   ├── Dashboard.tsx       # Live KPI widgets, SVG visualizations, and notifications
│   │   ├── SingleReport.tsx    # Printable PDF-optimized sustainability audit sheets
│   │   ├── RecyclingCenters.tsx# Network directory with interactive SVG map & Admin CRUD panel
│   │   └── Resources.tsx       # Scientific degradation chapters & interactive FAQ accordion
│   ├── types.ts                # Centralized TypeScript model interfaces
│   ├── main.tsx                # Client entry point
│   └── index.css               # Global CSS, Inter/JetBrains fonts, and print media overrides
├── server.ts                   # Central Express server & Vite middleware orchestrator
├── package.json                # Dev/Build scripts & node dependencies
├── tsconfig.json               # Strictly typed TypeScript configuration
└── vite.config.ts              # Vite asset compiler and bundler config
```

---

## 🛠️ Installation & Local Running

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **NPM**: v9.0.0 or higher

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
Create a `.env` file at the root:
```env
# Google Gemini API key configuration
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# JWT encryption secret key
JWT_SECRET="solarcycle_ai_secure_token_secret_2026_key"
```

### Step 3: Boot Development Server
Run the unified full-stack server (Node backend + Vite HMR frontend):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 4: Build for Production Production
Compiles the static client React assets and bundles the TypeScript backend server into a single, self-contained `dist/server.cjs` file using `esbuild` for ultra-fast, cold-start compliant deployments:
```bash
npm run build
npm start
```

---

## ⚡ API Endpoint Documentation

### 1. Authentication
- **`POST /api/auth/register`**: Creates a member or administrator account.
- **`POST /api/auth/login`**: Authenticates user and returns JWT session token.
- **`GET /api/auth/me`**: Fetches details of current authorized session profile.

### 2. Assessments
- **`GET /api/assessments`**: Lists assessments (filtered by user ownership; admins see all).
- **`POST /api/assessments`**: Triggers Google Gemini-2.5-Flash to analyze specifications and log physical/electrical anomalies.
- **`GET /api/assessments/:id`**: Returns details for a single assessment record.
- **`DELETE /api/assessments/:id`**: Permanently deletes an assessment.
- **`GET /api/assessments/:id/report`**: Computes carbon equivalents and compiles UN SDG alignment registry.

### 3. Recycling Directory
- **`GET /api/recycling-centers`**: Public search directory of certified recycling facilities.
- **`POST /api/recycling-centers`**: Adds a new recycling center (Admin only).
- **`PUT /api/recycling-centers/:id`**: Modifies facility parameters and capacities (Admin only).
- **`DELETE /api/recycling-centers/:id`**: Decommissions center from network database (Admin only).

### 4. Utilities
- **`GET /api/stats`**: Compiles dashboard analytics counters, monthly timelines, and material distribution datasets.
- **`GET /api/notifications`**: Pulls system alerts.
- **`POST /api/notifications/:id/read`**: Marks alert as read.

---

## 📄 License
Licensed under the Apache 2.0 License. Designed with love for sustainable clean energy.
