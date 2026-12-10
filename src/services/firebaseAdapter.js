import { getFirebaseClients } from './firebaseConfig.js';
import { createSeedState } from '../data/seedData.js';
import { ROLES } from '../utils/constants.js';
import { assertAuthorized } from '../utils/permissions.js';
import { searchAndRankDonors, findLikelyDuplicateRequests } from '../utils/matching.js';

/**
 * Optional Firebase Auth + Firestore adapter implementing the exact same
 * service interface as localAdapter. Selected automatically ONLY when
 * VITE_FIREBASE_* credentials are provided.
 */
async function readCollection(colName) {
  const { db } = await getFirebaseClients();
  const { collection, getDocs } = await import('firebase/firestore');
  const snap = await getDocs(collection(db, colName));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function writeDoc(colName, id, data) {
  const { db } = await getFirebaseClients();
  const { doc, setDoc } = await import('firebase/firestore');
  await setDoc(doc(db, colName, id), data, { merge: true });
  return data;
}

async function getCurrentFirebaseUserProfile() {
  const { auth, db } = await getFirebaseClients();
  const current = auth.currentUser;
  if (!current) return null;
  const { doc, getDoc } = await import('firebase/firestore');
  const snap = await getDoc(doc(db, 'users', current.uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export const firebaseAdapter = {
  authService: {
    async getCurrentUser() {
      return getCurrentFirebaseUserProfile();
    },

    async login(email, password) {
      const { auth } = await getFirebaseClients();
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      await signInWithEmailAndPassword(auth, email, password);
      return getCurrentFirebaseUserProfile();
    },

    async register(payload) {
      const { auth } = await getFirebaseClients();
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      const cred = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
      const userDoc = {
        id: cred.user.uid,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        linkedEntityId: cred.user.uid,
        city: payload.city || 'Bengaluru',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      await writeDoc('users', cred.user.uid, userDoc);
      return userDoc;
    },

    async logout() {
      const { auth } = await getFirebaseClients();
      const { signOut } = await import('firebase/auth');
      await signOut(auth);
      return true;
    },
  },

  donorService: {
    async listDonors() {
      return readCollection('donors');
    },
    async getDonorById(donorId) {
      const donors = await readCollection('donors');
      return donors.find((d) => d.id === donorId) || null;
    },
    async findMatchingDonors(filters = {}, requestId = null) {
      const [donors, requests, actor] = await Promise.all([
        readCollection('donors'),
        requestId ? readCollection('bloodRequests') : Promise.resolve([]),
        getCurrentFirebaseUserProfile(),
      ]);
      const req = requestId ? requests.find((r) => r.id === requestId) || null : null;
      return searchAndRankDonors(donors, filters, req, actor);
    },
    async updateDonorProfile(donorId, updates) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'DONOR_MANAGE_OWN_PROFILE');
      return writeDoc('donors', donorId, updates);
    },
    async toggleAvailability(donorId, available) {
      return firebaseAdapter.donorService.updateDonorProfile(donorId, { available: Boolean(available) });
    },
    async recordDonation(payload) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'DONOR_RECORD_DONATION');
      const id = `DN-${Date.now()}`;
      return writeDoc('donations', id, { ...payload, id });
    },
    async getDonorHistoryAndBadges(donorId) {
      const [donations, achievements] = await Promise.all([
        readCollection('donations'),
        readCollection('achievements'),
      ]);
      return {
        donations: donations.filter((d) => d.donorId === donorId),
        unlocked: achievements.filter((a) => a.donorId === donorId),
        tiers: [],
      };
    },
  },

  requestService: {
    async listRequests() {
      return readCollection('bloodRequests');
    },
    async getPublicCommunityBoard() {
      const requests = await readCollection('bloodRequests');
      return requests.map((r) => ({
        id: r.id,
        bloodGroup: r.bloodGroup,
        city: r.city,
        urgency: r.urgency,
        unitsRequired: r.unitsRequired,
        status: r.status,
      }));
    },
    async getRequestById(requestId) {
      const requests = await readCollection('bloodRequests');
      return requests.find((r) => r.id === requestId) || null;
    },
    async checkDuplicates(draft) {
      const requests = await readCollection('bloodRequests');
      return findLikelyDuplicateRequests(requests, draft);
    },
    async createRequest(payload) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'REQUEST_CREATE');
      const id = `REQ-${Date.now()}`;
      return writeDoc('bloodRequests', id, { ...payload, id, createdAt: new Date().toISOString(), status: 'Submitted' });
    },
    async updateRequestStatus(requestId, nextStatus, note = '') {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, nextStatus === 'Cancelled' ? 'REQUEST_CANCEL' : 'REQUEST_ADVANCE_STATUS');
      return writeDoc('bloodRequests', requestId, { status: nextStatus, lastNote: note });
    },
    async respondAsDonor(requestId, responseStatus, note = '') {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'DONOR_RESPOND_TO_REQUEST');
      const req = await firebaseAdapter.requestService.getRequestById(requestId);
      const responses = [...(req?.donorResponses || []), { donorId: actor.linkedEntityId, status: responseStatus, note, updatedAt: new Date().toISOString() }];
      return writeDoc('bloodRequests', requestId, { donorResponses: responses });
    },
    async requestBackupAssistance(requestId) {
      return writeDoc('bloodRequests', requestId, { backupRequested: true });
    },
    async addVolunteerAction(requestId, actionText) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'VOLUNTEER_ACT_NON_MEDICAL');
      const req = await firebaseAdapter.requestService.getRequestById(requestId);
      const volunteerActions = [...(req?.volunteerActions || []), { volunteerId: actor.linkedEntityId, action: actionText, at: new Date().toISOString() }];
      return writeDoc('bloodRequests', requestId, { volunteerActions });
    },
    async cancelRequest(requestId, reason = '') {
      return firebaseAdapter.requestService.updateRequestStatus(requestId, 'Cancelled', reason);
    },
  },

  notificationService: {
    async listNotificationsForUser(userId) {
      const all = await readCollection('notifications');
      return all.filter((n) => n.userId === userId);
    },
    async getUnreadCount(userId) {
      const items = await firebaseAdapter.notificationService.listNotificationsForUser(userId);
      return items.filter((n) => !n.read).length;
    },
    async markAsRead(notificationId) {
      return writeDoc('notifications', notificationId, { read: true });
    },
    async markAllAsRead(userId) {
      const items = await firebaseAdapter.notificationService.listNotificationsForUser(userId);
      await Promise.all(items.map((n) => writeDoc('notifications', n.id, { read: true })));
      return true;
    },
  },

  analyticsService: {
    async getPlatformSummary() {
      const [donors, requests, donations, volunteers, bloodBanks, hospitals] = await Promise.all([
        readCollection('donors'),
        readCollection('bloodRequests'),
        readCollection('donations'),
        readCollection('volunteers'),
        readCollection('bloodBanks'),
        readCollection('hospitals'),
      ]);
      const fulfilled = requests.filter((r) => r.status === 'Fulfilled').length;
      const coordinated = requests.filter((r) =>
        ['Responses Received', 'Assistance Coordinated', 'Fulfilled'].includes(r.status)
      ).length;
      const activeRequests = requests.filter(
        (r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
      ).length;
      return {
        totalDonors: donors.length,
        availableDonors: donors.filter((d) => d.available && d.consentToContact).length,
        totalRequests: requests.length,
        activeRequests,
        coordinatedRequests: coordinated,
        fulfilledRequests: fulfilled,
        recordedDonations: donations.length,
        activeVolunteers: volunteers.filter((v) => v.available).length,
        completionRate: requests.length ? Math.round((fulfilled / requests.length) * 100) : 0,
        totalBloodBanks: bloodBanks.length,
        totalHospitals: hospitals.length,
      };
    },
    async getBloodGroupDistribution() {
      const donors = await readCollection('donors');
      const counts = new Map();
      for (const d of donors) counts.set(d.bloodGroup, (counts.get(d.bloodGroup) || 0) + 1);
      return Array.from(counts.entries()).map(([bloodGroup, count]) => ({ bloodGroup, donors: count }));
    },
    async getCityActivity() {
      const [donors, requests, donations] = await Promise.all([
        readCollection('donors'),
        readCollection('bloodRequests'),
        readCollection('donations'),
      ]);
      const cities = new Set([...donors.map((d) => d.city), ...requests.map((r) => r.city)]);
      return Array.from(cities).map((city) => ({
        city,
        donors: donors.filter((d) => d.city === city).length,
        requests: requests.filter((r) => r.city === city).length,
        donations: donations.filter((dn) => dn.city === city).length,
      }));
    },
    async getMonthlyActivity() {
      const [donations, requests] = await Promise.all([
        readCollection('donations'),
        readCollection('bloodRequests'),
      ]);
      const buckets = new Map();
      const addPoint = (iso, field) => {
        if (!iso) return;
        const key = String(iso).slice(0, 7);
        const cur = buckets.get(key) || { month: key, donations: 0, requests: 0 };
        cur[field] += 1;
        buckets.set(key, cur);
      };
      donations.forEach((d) => addPoint(d.date, 'donations'));
      requests.forEach((r) => addPoint(r.createdAt, 'requests'));
      return Array.from(buckets.values()).sort((a, b) => a.month.localeCompare(b.month));
    },
    async getBloodBanks() { return readCollection('bloodBanks'); },
    async getHospitals() { return readCollection('hospitals'); },
    async getBloodInventory() { return readCollection('bloodInventory'); },
    async updateInventoryItem(inventoryId, unitsAvailable) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'BLOOD_BANK_MANAGE_INVENTORY');
      const units = Math.max(0, Number(unitsAvailable || 0));
      const status = units === 0 ? 'Not Recorded' : units <= 2 ? 'Low Stock' : 'Available';
      return writeDoc('bloodInventory', inventoryId, {
        unitsAvailable: units,
        status,
        publishedByDesk: true,
        updatedAt: new Date().toISOString(),
      });
    },
    async upsertInventoryGroup(bloodBankId, bloodGroup, unitsAvailable) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'BLOOD_BANK_MANAGE_INVENTORY');
      const existing = (await readCollection('bloodInventory')).find(
        (i) => i.bloodBankId === bloodBankId && i.bloodGroup === bloodGroup
      );
      const id = existing?.id || `INV-${Date.now()}`;
      const units = Math.max(0, Number(unitsAvailable || 0));
      const status = units === 0 ? 'Not Recorded' : units <= 2 ? 'Low Stock' : 'Available';
      return writeDoc('bloodInventory', id, {
        id,
        bloodBankId,
        bloodGroup,
        unitsAvailable: units,
        status,
        publishedByDesk: true,
        updatedAt: new Date().toISOString(),
      });
    },
    async getVolunteers() { return readCollection('volunteers'); },
    async toggleVolunteerAvailability(volunteerId, available) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'VOLUNTEER_ACT_NON_MEDICAL');
      return writeDoc('volunteers', volunteerId, { available: Boolean(available) });
    },
    async getRareNetworkData() {
      const [rareDonors, requests] = await Promise.all([
        readCollection('rareDonors'),
        readCollection('bloodRequests'),
      ]);
      return { rareDonors, rareRequests: requests.filter((r) => r.bloodGroup === 'Bombay (hh)') };
    },
    async getPublicContent() {
      const [faqs, awarenessArticles, successStories] = await Promise.all([
        readCollection('faqs'),
        readCollection('awarenessArticles'),
        readCollection('successStories'),
      ]);
      return { faqs, awarenessArticles, successStories };
    },
    async submitContactForm(payload) {
      const id = `MSG-${Date.now()}`;
      return writeDoc('contactSubmissions', id, { ...payload, id, submittedAt: new Date().toISOString() });
    },
  },

  userService: {
    async listAllUsers() {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
      return readCollection('users');
    },
    async updateUserStatus(userId, nextStatus) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
      return writeDoc('users', userId, { status: nextStatus });
    },
    async getAdminLogs() {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
      return readCollection('adminLogs');
    },
    async upsertArticle(article) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
      const id = article.id || `ART-${Date.now()}`;
      return writeDoc('awarenessArticles', id, { ...article, id });
    },
    async deleteArticle(articleId) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
      const { db } = await getFirebaseClients();
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'awarenessArticles', articleId));
      return true;
    },
    async upsertFaq(faq) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
      const id = faq.id || `FAQ-${Date.now()}`;
      return writeDoc('faqs', id, { ...faq, id });
    },
    async deleteFaq(faqId) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
      const { db } = await getFirebaseClients();
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'faqs', faqId));
      return true;
    },
    async exportDatasetRows(datasetKey) {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_EXPORT_DATA');
      return readCollection(datasetKey);
    },
  },

  maintenanceService: {
    async restoreSnapshot() {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MAINTENANCE');
      const seed = createSeedState();
      const collections = ['donors', 'patients', 'bloodRequests', 'bloodBanks', 'hospitals', 'volunteers', 'donations', 'notifications', 'rareDonors', 'successStories', 'faqs', 'awarenessArticles', 'bloodInventory', 'achievements', 'adminLogs'];
      for (const col of collections) {
        await Promise.all((seed[col] || []).map((item) => writeDoc(col, item.id, item)));
      }
      return seed;
    },
    async archiveCommunityRecords() {
      const actor = await getCurrentFirebaseUserProfile();
      assertAuthorized(actor, 'ADMIN_MAINTENANCE');
      return { cleared: true };
    },
    async resetBaseline() {
      return firebaseAdapter.maintenanceService.restoreSnapshot();
    },
  },
};

export { ROLES };
