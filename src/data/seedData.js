import { STORE_VERSION, ANCHOR_DATE } from '../utils/constants.js';
import {
  buildSeedUsers,
  buildSeedDonors,
  buildSeedPatients,
  buildSeedBloodBanks,
  buildSeedHospitals,
  buildSeedVolunteers,
  buildSeedDonations,
} from './seedPart1.js';
import {
  buildSeedRequests,
  buildSeedNotifications,
  buildSeedRareDonors,
  buildSeedSuccessStories,
  buildSeedFaqs,
  buildSeedAwarenessArticles,
  buildSeedBloodInventory,
  buildSeedAchievements,
  buildSeedAdminLogs,
} from './seedPart2.js';

/**
 * Generates the complete, deterministic, idempotent Pomegranate initial store.
 * Every call returns a fresh deep structure anchored to ANCHOR_DATE with
 * exactly 10 records in each of the 15 domain datasets (150 total).
 */
export function createSeedState() {
  return {
    version: STORE_VERSION,
    anchorDate: ANCHOR_DATE,
    users: buildSeedUsers(),
    donors: buildSeedDonors(),
    patients: buildSeedPatients(),
    bloodRequests: buildSeedRequests(),
    bloodBanks: buildSeedBloodBanks(),
    hospitals: buildSeedHospitals(),
    volunteers: buildSeedVolunteers(),
    donations: buildSeedDonations(),
    notifications: buildSeedNotifications(),
    rareDonors: buildSeedRareDonors(),
    successStories: buildSeedSuccessStories(),
    faqs: buildSeedFaqs(),
    awarenessArticles: buildSeedAwarenessArticles(),
    bloodInventory: buildSeedBloodInventory(),
    achievements: buildSeedAchievements(),
    adminLogs: buildSeedAdminLogs(),
    contactSubmissions: [],
  };
}
