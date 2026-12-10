# Pomegranate – Emergency Blood Donor & Assistance Platform

**Every Drop Carries Hope.** · *Connecting Donors. Saving Lives.*

Pomegranate is a community-powered emergency blood donor discovery and assistance coordination platform. It runs out of the box using local browser persistence (`localStorage` under `pomegranate:v3`), supports archiving community records or restoring verified directories, and connects to **Firebase Auth + Firestore** automatically when environment credentials are provided.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router v6, JavaScript
- **Icons, Charts, Maps & QR:** Lucide React, Recharts, Leaflet + OpenStreetMap, `qrcode.react`
- **Styling:** Custom CSS design system using CSS variables, Flexbox/Grid, and responsive media queries (no external CSS frameworks)
- **Data Persistence:** Unified store persisted under `pomegranate:v3` with deterministic seeding (`ANCHOR_DATE = 2026-12-10`)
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

## Seeded Portal Accounts (Local Development)

Default local development password for seeded accounts: **`PomegranateCare#2026`**

| Role | Email | Linked Record |
|---|---|---|
| Donor | `aarav.kulkarni@pomegranate.org.in` | `DON-001` (Aarav Kulkarni · O+ · Bengaluru) |
| Patient / Requester | `meera.nair@pomegranate.org.in` | `PAT-001` (Meera Nair · Bengaluru) |
| Blood Bank | `bb.desk@pomegranate.org.in` | `BB-001` (Karnataka Red Cross Blood Bank (IRCS)) |
| Hospital / Coordinator | `hospital.desk@pomegranate.org.in` | `HOS-001` (Manipal Hospital (Old Airport Road)) |
| Volunteer | `rohan.deshmukh@pomegranate.org.in` | `VOL-001` (Rohan Deshmukh · Bengaluru) |
| Admin | `admin@pomegranate.org.in` | `ADM-001` (Anirudh Menon) |

New users can register any role directly on `/register`, or sign in on `/login`.

---

## Directory & Community Data Controls

- **Verified Institutional Directories:** Blood banks, hospitals, and immunohematology rare-blood reference centres include real Indian locations, helpline numbers, official emails, and e-RaktKosh live stock links alongside seeded community donor/patient profiles.
- **Deterministic Starter Records:** On first launch (or when `pomegranate:v3` is absent/outdated), `loadStore()` seeds 15 domain datasets with **10 records each (150 total)** anchored to `2026-12-10T10:00:00.000Z`. Refreshing the browser never duplicates records.
- **Archive Community Records:** In Admin Hub → *CSV Export & Data Tools*, click **Archive Community Records** to clear community people, requests, and stories while retaining verified blood bank/hospital directories and guides.
- **Restore Directory Snapshot:** Restores the 150 canonical records while preserving newly registered/created items.
- **Reset Platform Cache:** Resets all datasets back to the clean baseline (with confirmation dialog and audit log entry).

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

## Local Persistence Notes

- Without Firebase configuration, data is stored locally in the browser (`localStorage`), so state does not sync across separate devices until Firebase Auth + Firestore is configured.
- Public live component stock verification links directly to India's official **e-RaktKosh** portal (`https://eraktkosh.mohfw.gov.in`) alongside desk updates published inside the Blood Bank Hub.
- Contact form submissions are persisted in the platform store when Firebase is not configured.
- Passwords are stored as salted hashes and never exposed in user profiles or public listings.

---

## Presentation Walkthrough Script (5 Minutes)

1. **Landing (`/`) & Brand Story:** Highlight the Pomegranate identity (*Every Drop Carries Hope.*), live computed stats, interactive Blood Group selector, and medical disclaimers.
2. **Smart Matching & Bombay (`hh`) Safety (`/find-donors` & `/rare-network`):** Filter Bengaluru `O+`, open *"Why this match?"* to show the 5 weighted factors and masked donor phone numbers. Then select `Bombay (hh)` to demonstrate that ordinary `O` donors are strictly excluded and backup pathways appear.
3. **Blood Banks & Hospitals (`/blood-banks` & `/hospitals`):** Showcase verified Indian blood centres and partner hospitals with real contact numbers, emails, maps, and e-RaktKosh live stock integration.
4. **Emergency SOS & Duplicate Check (`/emergency-assistance`):** Sign in as a patient on `/login` (or register on `/register`), submit a request matching an existing hospital/group/city to trigger the **Duplicate Request Confirmation Dialog**, proceed, and inspect the anonymized Community Emergency Board.
5. **Donor Consent & QR ID (`/login` → Donor Hub):** Log in as `aarav.kulkarni@pomegranate.org.in`, view the new matching request, click **Accept & Consent**, verify your **Digital Donor ID + QR** tab, and record a donation to see **Achievements** and analytics update immediately.
6. **Hospital & Admin Governance (`/login` → Hospital / Admin Hub):** Log in as `hospital.desk@pomegranate.org.in` to see the unlocked donor phone number after consent, then log in as `admin@pomegranate.org.in` to view Recharts analytics, export CSV, and inspect Activity Logs.
