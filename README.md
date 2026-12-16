# DegreeFyd Online Counsellor Leaderboard

Real-time, strictly **read-only** PostgreSQL admissions & incentive leaderboard built with **React + Vite + Tailwind CSS + Three.js** (100% pure JavaScript/JSX — no TypeScript).

## Key Features

- **Strictly Read-Only Database Sync (`BEGIN READ ONLY`):**
  - **`degreefyd_crm`** (`public.students` + `public.student_finances`): Live December/current-IST-month Online admissions, `deposit_amount`, `total_variable`, `fee_type`, `payment_mode`, `subvention_deducted`, `tds_deducted`, `current_status`, `is_clashed`, `lms_credentials_shared`, and `classes_started`.
  - **`degreefyd_marketing_hub`** (`public.targets` + `public.college_targets`): Monthly & weekly counsellor/college targets.
- **Dual-Fee Calculation:**
  - **Target vs Achievement & Revenue Forecast:** Calculated from `students.deposit_amount`.
  - **Incentive & Slabs:** Calculated from `student_finances.total_variable` (after commission, EMI subvention, and TDS deductions) with `min 4 admissions` eligibility and `Google` (`0.75%–1.50%`) / `Meta` (`1.00%–2.00%`) slab rates.
- **Role-Based Views & Monitor Mode:**
  - **Monitor View** enabled by default after login (full-screen, compact page switcher).
  - **Admin:** Overview, Leaderboard, Team Battle (`%` only), Slab Chase, Universities, Live Admissions, Incentive Calculator, Data & Sync.
  - **Counsellor:** Leaderboard (with private `Est. Incentive` masked for other counsellors, 1-row `Me` snapshot, scoped `My Status` clash/LMS/finance panel), Team Battle (`%` only), Slab Chase, Incentive Calculator.

---

## Project Structure

```text
api/
  _db.js                # Multi-DB pg.Pool with BEGIN READ ONLY transaction guard
  leaderboard.js        # GET /api/leaderboard (degreefyd_crm)
  targets.js            # GET /api/targets (degreefyd_marketing_hub)
src/
  App.jsx               # Role routing, Monitor View, page shell
  data/
    incentive.js        # Slab table, eligibility & INR formatting helpers
    targets.js          # Fallback target definitions & overrides
    sheetParser.js      # Excel target workbook import/export
    useLeaderboardData.js # 60s polling & dual-fee dashboard aggregation
  components/
    OverviewPage.jsx
    LeaderboardPage.jsx
    TeamBattlePage.jsx
    SlabChasePage.jsx
    UniversitiesPage.jsx
    FeedPage.jsx
    CalculatorPage.jsx
    SyncPage.jsx
    LoginPage.jsx
    Topbar.jsx
    Sidebar.jsx
    Charts.jsx
    Dropdown.jsx
    ThreeBackdrop.jsx
    ThreePodium.jsx
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure `.env.local`** (never commit this file — it is ignored by `.gitignore`):
   ```env
   DB_HOST=<postgres-host>
   DB_PORT=54321
   DB_NAME=degreefyd_marketing_hub
   DB_USER=<read-only-or-db-user>
   DB_PASSWORD=<db-password>
   DB_SSL=false
   ```

3. **Run locally (with port-forwarding support):**
   ```bash
   npm run dev -- --host 0.0.0.0 --port 5174 --strictPort
   ```

4. **Production build:**
   ```bash
   npm run build
   ```

---

## Vercel Deployment Notes

Add the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `DB_SSL` environment variables in your Vercel Project Settings before deploying so `/api/leaderboard` and `/api/targets` can connect to PostgreSQL.
