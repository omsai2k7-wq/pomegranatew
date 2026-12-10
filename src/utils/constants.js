export const APP_NAME = 'Pomegranate';
export const APP_TAGLINE = 'Every Drop Carries Hope.';
export const APP_SUPPORTING_LINE = 'Connecting Donors. Saving Lives.';
export const STORE_VERSION = 'pomegranate:v3';
export const SESSION_KEY = 'pomegranate:session:v3';

/**
 * Documented deterministic anchor date so all seeded relative dates remain
 * logically consistent across resets and refreshes.
 */
export const ANCHOR_DATE = '2026-12-10T10:00:00.000Z';

/**
 * Conservative general-guidance interval (in days) between whole-blood
 * donations used strictly for discovery filtering. Eligibility is always
 * determined by qualified healthcare professionals.
 */
export const CONSERVATIVE_DONATION_INTERVAL_DAYS = 90;

export const ROLES = {
  DONOR: 'donor',
  PATIENT: 'patient',
  BLOOD_BANK: 'blood_bank',
  HOSPITAL: 'hospital',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  [ROLES.DONOR]: 'Donor',
  [ROLES.PATIENT]: 'Patient / Requester',
  [ROLES.BLOOD_BANK]: 'Blood Bank',
  [ROLES.HOSPITAL]: 'Hospital / Coordinator',
  [ROLES.VOLUNTEER]: 'Volunteer',
  [ROLES.ADMIN]: 'Administrator',
};

export const ROLE_DASHBOARD_PATHS = {
  [ROLES.DONOR]: '/dashboard/donor',
  [ROLES.PATIENT]: '/dashboard/patient',
  [ROLES.BLOOD_BANK]: '/dashboard/blood-bank',
  [ROLES.HOSPITAL]: '/dashboard/hospital',
  [ROLES.VOLUNTEER]: '/dashboard/volunteer',
  [ROLES.ADMIN]: '/dashboard/admin',
};

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const ALL_BLOOD_GROUPS_WITH_RARE = [...BLOOD_GROUPS, 'Bombay (hh)'];

export const REQUEST_STATUSES = [
  'Submitted',
  'Searching for Donors',
  'Donors Notified',
  'Responses Received',
  'Assistance Coordinated',
  'Fulfilled',
  'Cancelled',
  'Expired',
];

export const ACTIVE_REQUEST_STATUSES = [
  'Submitted',
  'Searching for Donors',
  'Donors Notified',
  'Responses Received',
  'Assistance Coordinated',
];

export const TERMINAL_REQUEST_STATUSES = ['Fulfilled', 'Cancelled', 'Expired'];

/**
 * Enforced status transitions for emergency blood requests.
 * Supports step-by-step forward progression, Cancellation before Fulfilled,
 * and automatic Expiry when requiredBy elapses.
 */
export const ALLOWED_STATUS_TRANSITIONS = {
  Submitted: ['Searching for Donors', 'Cancelled', 'Expired'],
  'Searching for Donors': ['Donors Notified', 'Cancelled', 'Expired'],
  'Donors Notified': ['Responses Received', 'Assistance Coordinated', 'Cancelled', 'Expired'],
  'Responses Received': ['Assistance Coordinated', 'Fulfilled', 'Cancelled', 'Expired'],
  'Assistance Coordinated': ['Fulfilled', 'Cancelled', 'Expired'],
  Fulfilled: [],
  Cancelled: [],
  Expired: [],
};

export const URGENCY_LEVELS = ['Critical', 'Urgent', 'Standard'];

export const CITIES = ['Bengaluru', 'Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi'];

export const CITY_COORDINATES = {
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Delhi: { lat: 28.6139, lng: 77.209 },
};

/**
 * Documented Discovery Score weights (sum = 100).
 * This is a discovery score, NOT medical compatibility.
 */
export const MATCH_WEIGHTS = {
  bloodGroupSuitability: 30,
  proximity: 30,
  availability: 20,
  profileCompleteness: 10,
  responseStatus: 10,
};

export const ACHIEVEMENT_TIERS = [
  {
    key: 'First Step',
    minDonations: 1,
    description: 'Completed your first recorded community blood donation.',
    tone: 'blush',
  },
  {
    key: 'Helping Hand',
    minDonations: 2,
    description: 'Recorded 2 voluntary donations supporting emergency care.',
    tone: 'blush',
  },
  {
    key: 'Life Supporter',
    minDonations: 3,
    description: 'Recorded 3 voluntary donations with safe medical spacing.',
    tone: 'success',
  },
  {
    key: 'Community Hero',
    minDonations: 5,
    description: 'Reached 5 recorded donations across community campaigns.',
    tone: 'success',
  },
  {
    key: 'Regular Donor',
    minDonations: 8,
    description: 'Sustained long-term voluntary donor commitment (8+ donations).',
    tone: 'primary',
  },
];

export const MEDICAL_DISCLAIMER =
  'Pomegranate is a donor discovery and assistance coordination platform. It does not replace medical professionals, blood banks, laboratory testing, compatibility testing, or emergency medical services. All donation eligibility and transfusion decisions must be made by qualified healthcare professionals.';

export const EMERGENCY_CALL_NOTICE =
  'In a life-threatening emergency, contact local emergency services immediately (India National Emergency Number: 112).';

export const SEED_PASSWORD = 'PomegranateCare#2026';

export const SEED_ACCOUNTS = [
  {
    role: ROLES.DONOR,
    label: 'Donor',
    email: 'aarav.kulkarni@pomegranate.org.in',
    entityId: 'DON-001',
    summary: 'Aarav Kulkarni · O+ · Bengaluru',
  },
  {
    role: ROLES.PATIENT,
    label: 'Patient / Requester',
    email: 'meera.nair@pomegranate.org.in',
    entityId: 'PAT-001',
    summary: 'Meera Nair · Active requests & matches',
  },
  {
    role: ROLES.BLOOD_BANK,
    label: 'Blood Bank',
    email: 'bb.desk@pomegranate.org.in',
    entityId: 'BB-001',
    summary: 'Karnataka Red Cross Blood Bank (IRCS) · Bengaluru',
  },
  {
    role: ROLES.HOSPITAL,
    label: 'Hospital / Coordinator',
    email: 'hospital.desk@pomegranate.org.in',
    entityId: 'HOS-001',
    summary: 'Manipal Hospital (Old Airport Road) · Desk Coordinator',
  },
  {
    role: ROLES.VOLUNTEER,
    label: 'Volunteer',
    email: 'rohan.deshmukh@pomegranate.org.in',
    entityId: 'VOL-001',
    summary: 'Rohan Deshmukh · Community Logistics & Outreach',
  },
  {
    role: ROLES.ADMIN,
    label: 'Admin',
    email: 'admin@pomegranate.org.in',
    entityId: 'ADM-001',
    summary: 'Platform Governance, Exports & Audit Tools',
  },
];

export const COLLECTION_NAMES = [
  'users',
  'donors',
  'patients',
  'bloodRequests',
  'bloodBanks',
  'hospitals',
  'volunteers',
  'donations',
  'notifications',
  'rareDonors',
  'successStories',
  'faqs',
  'awarenessArticles',
  'bloodInventory',
  'achievements',
  'adminLogs',
];

export const FIFTEEN_SEEDED_DATASETS = [
  'donors',
  'patients',
  'bloodRequests',
  'bloodBanks',
  'hospitals',
  'volunteers',
  'donations',
  'notifications',
  'rareDonors',
  'successStories',
  'faqs',
  'awarenessArticles',
  'bloodInventory',
  'achievements',
  'adminLogs',
];
