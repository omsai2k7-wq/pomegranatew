# Pomegranate – Emergency Blood Donor & Assistance Platform

**Every Drop Carries Hope.** · *Connecting Donors. Saving Lives.*

Pomegranate is a community-powered emergency blood donor discovery and assistance coordination platform. It runs out of the box using local browser persistence (`localStorage` under `pomegranate:v2`), supports starting from a completely empty workspace or preloaded starter records, and connects to **Firebase Auth + Firestore** automatically when environment credentials are provided.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router v6, JavaScript
- **Icons, Charts, Maps & QR:** Lucide React, Recharts, Leaflet + OpenStreetMap, `qrcode.react`
- **Styling:** Custom CSS design system using CSS variables, Flexbox/Grid, and responsive media queries (no external CSS frameworks)
- **Data Persistence:** Unified store persisted under `pomegranate:v1` with deterministic seeding (`ANCHOR_DATE = 2026-12-10`)
- **Optional Backend:** Firebase Auth + Cloud Firestore (`src/services/firebaseAdapter.js`)

---

## Folder Structure

```text
pomegranate/
├── public/
│   ├── favicon.svg
│   ├── logo-mark.svg
│   └── logo.svg
├── scripts/
│   └── verify-seed.mjs
├── src/
│   ├── components/       # Reusable UI, Smart Matching, Backup Assistance, Maps, Charts, QR Card
│   ├── context/          # Unified React StoreContext
│   ├── dashboards/       # 6 role hubs (Donor, Patient, Blood Bank, Hospital, Volunteer, Admin)
│   ├── data/             # Deterministic 15x10 (150-record) seed datasets & blood group info
│   ├── layouts/          # PublicLayout & responsive DashboardLayout
│   ├── pages/            # 15 public pages + Rare Network + 404
│   ├── services/         # localStore, localAdapter, firebaseAdapter, firebaseConfig, index
│   ├── styles/           # CSS tokens, global, components, layouts, pages, dashboards
│   ├── utils/            # constants, crypto, csv, date, geo, matching, permissions
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── pomegranate.test.js
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

```bash
npm install
npm run dev
```

### Build & Verification Commands

```bash
npm run verify:seed   # Asserts 15 datasets × 10 records = 150, unique IDs, valid foreign keys
npm test              # Runs Vitest suite (RBAC, matching, Bombay hh, duplicate check, CSV, reset)
npm run build         # Production Vite bundle
```

---

## Demo Accounts (Zero-Config Demo Mode)

Shared demonstration password for all 6 roles: **`PomegranateDemo123!`**

| Role | Email | Linked Record |
|---|---|---|
| Donor | `donor@pomegranate.demo` | `DON-001` (Aarav Kulkarni · O+ · Bengaluru) |
| Patient / Requester | `patient@pomegranate.demo` | `PAT-001` (Meera Nair · Bengaluru) |
| Blood Bank | `bloodbank@pomegranate.demo` | `BB-001` (Karnataka Red Cross Blood Bank (IRCS)) |
| Hospital / Coordinator | `hospital@pomegranate.demo` | `HOS-001` (Manipal Hospital (Old Airport Road)) |
| Volunteer | `volunteer@pomegranate.demo` | `VOL-001` (Rohan Deshmukh · Bengaluru) |
| Admin | `admin@pomegranate.demo` | `ADM-001` (Anirudh Menon) |

Use the **Demonstration Account Panel** on `/login` to auto-fill any role in one click.

---

## Workspace Data, Empty Mode & Resetting

- **Deterministic Starter Records:** On first launch (or when `pomegranate:v2` is absent/outdated), `loadStore()` seeds 15 domain datasets with **10 records each (150 total)**—including verified Indian blood banks and hospitals alongside fictional sample people/profiles—anchored to `2026-12-10T10:00:00.000Z`. Refreshing the browser never duplicates records.
- **Clear Sample Data (Start Empty):** In Admin Hub → *CSV Export & Data Tools*, click **Clear Sample Data (Start Empty)** to clear all sample people, requests, and stories while retaining verified blood bank/hospital directories and guides so you can operate completely from zero.
- **Restore Starter Records:** Restores the 150 canonical records while preserving newly registered/created items.
- **Reset to Baseline:** Resets all datasets back to the clean 150-record starter baseline (with confirmation dialog and audit log entry).

---

## Connecting Firebase Later

Create a `.env` file in the project root with your Firebase project credentials:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

When `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, and `VITE_FIREBASE_PROJECT_ID` are set, `src/services/index.js` automatically selects `firebaseAdapter` instead of `localAdapter`.

**Expected Firestore collections:**
`users`, `donors`, `patients`, `bloodRequests`, `bloodBanks`, `hospitals`, `volunteers`, `donations`, `notifications`, `rareDonors`, `successStories`, `faqs`, `awarenessArticles`, `bloodInventory`, `achievements`, `adminLogs`

---

## Smart Donor Discovery Score Formula

Pomegranate computes an explainable **0–100% Discovery Score** (strictly a discovery ranking, **never** medical compatibility):

- **Blood Group Alignment (30 pts):** Exact group = 30; preliminary ABO/Rh alignment = 20; **Bombay (hh)** strictly excludes ordinary group O (0 pts, blocked).
- **Geographic Proximity (30 pts):** Same area = 30; same city ≤ 10 km = 27; same city > 10 km = 24; nearby regional city = 14; distant = 5 (using Haversine distance).
- **Availability & Resting Window (20 pts):** Opted-in, available, and outside the conservative 90-day resting guidance = 20.
- **Profile Completeness (10 pts):** Proportional to filled profile fields.
- **Response Status (10 pts):** Accepted = 10, pending = 7, declined = 0, otherwise donor historical response rating.

---

## Known Demo-Mode Limitations

- All data is stored locally in a single browser (`localStorage`), so state does not sync across separate devices or browsers unless Firebase is configured.
- All blood inventory figures are illustrative (**Demo Inventory: Not Live Availability**).
- Contact form submissions are persisted locally for demonstration only; no external emails or SMS alerts are dispatched.
- Passwords are hashed locally with a deterministic demo hash for zero-backend demonstration; real production deployment should use Firebase Auth or server-side authentication.

---

## IDT Presentation Walkthrough Script (5 Minutes)

1. **Landing (`/`) & Brand Story:** Highlight the Pomegranate identity (*Every Drop Carries Hope.*), live computed stats, interactive Blood Group selector, and medical disclaimers.
2. **Smart Matching & Bombay (`hh`) Safety (`/find-donors` & `/rare-network`):** Filter Bengaluru `O+`, open *"Why this match?"* to show the 5 weighted factors and masked donor phone numbers. Then select `Bombay (hh)` to demonstrate that ordinary `O` donors are strictly excluded and backup pathways appear.
3. **Emergency SOS & Duplicate Check (`/emergency-assistance`):** Sign in via the 1-click Demo Patient button, submit a request matching an existing hospital/group/city to trigger the **Duplicate Request Confirmation Dialog**, proceed, and inspect the anonymized Community Emergency Board.
4. **Donor Consent & QR ID (`/login` → Donor Hub):** Log in as `donor@pomegranate.demo`, view the new matching request, click **Accept & Consent**, verify your **Digital Donor ID + QR** tab, and record a donation to see **Achievements** and analytics update immediately.
5. **Hospital Coordination (`/login` → Hospital Hub):** Log in as `hospital@pomegranate.demo`, see the unlocked donor phone number after consent, watch the **Multi-Donor Coordination progress bar**, and advance request status cleanly.
6. **Admin Analytics, CSV Export & Reset (`/login` → Admin Hub):** View live Recharts analytics, export `bloodRequests` CSV, check the **Activity Logs**, and demonstrate **Restore / Reset Demo Data** with confirmation.
