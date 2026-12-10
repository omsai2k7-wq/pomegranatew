import {
  ACHIEVEMENT_TIERS,
  ALLOWED_STATUS_TRANSITIONS,
  CITY_COORDINATES,
  ROLES,
  STORE_VERSION,
} from '../utils/constants.js';
import { addDaysISO } from '../utils/date.js';
import { hashPasswordSync, verifyPasswordSync, maskEmail, maskPhone, publicDonorDisplayName } from '../utils/crypto.js';
import { assertAuthorized } from '../utils/permissions.js';
import { findLikelyDuplicateRequests, searchAndRankDonors } from '../utils/matching.js';
import { createSeedState } from '../data/seedData.js';
import {
  generateNextId,
  getStoredSessionUserId,
  loadStore,
  setStoredSessionUserId,
  updateStore,
} from './localStore.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _omitted, ...safe } = user;
  return safe;
}

function getAuthenticatedActor(state) {
  const sessionUserId = getStoredSessionUserId();
  if (!sessionUserId) return null;
  const user = (state.users || []).find((u) => u.id === sessionUserId);
  return user ? sanitizeUser(user) : null;
}

function appendAdminLog(state, actor, action, targetType, targetId, details) {
  const logs = state.adminLogs || [];
  const nextLog = {
    id: generateNextId(logs, 'LOG'),
    actorId: actor?.id || 'SYSTEM',
    actorRole: actor?.role || 'system',
    action,
    targetType,
    targetId,
    details,
    timestamp: new Date().toISOString(),
  };
  return [nextLog, ...logs];
}

function createNotificationItem(state, userId, title, message, type, relatedId) {
  const notifications = state.notifications || [];
  return [
    {
      id: generateNextId(notifications, 'NTF'),
      userId,
      title,
      message,
      type,
      relatedId,
      read: false,
      createdAt: new Date().toISOString(),
    },
    ...notifications,
  ];
}

function findUserIdForEntity(state, entityId) {
  const u = (state.users || []).find(
    (usr) => usr.linkedEntityId === entityId || usr.id === entityId
  );
  return u?.id || null;
}

function syncAchievementsForDonor(state, donorId, nowIso) {
  const donorDonations = (state.donations || []).filter((d) => d.donorId === donorId);
  const count = donorDonations.length;
  const existing = state.achievements || [];
  const unlockedBadges = new Set(
    existing.filter((a) => a.donorId === donorId).map((a) => a.badge)
  );
  const additions = [];
  for (const tier of ACHIEVEMENT_TIERS) {
    if (count >= tier.minDonations && !unlockedBadges.has(tier.key)) {
      additions.push({
        id: generateNextId([...existing, ...additions], 'ACH'),
        donorId,
        badge: tier.key,
        unlockedAt: nowIso,
        donationCountAtUnlock: count,
      });
    }
  }
  return additions.length ? [...existing, ...additions] : existing;
}

export const localAdapter = {
  authService: {
    async getCurrentUser() {
      const state = loadStore();
      return getAuthenticatedActor(state);
    },

    async login(email, password) {
      const state = loadStore();
      const normalized = String(email || '').trim().toLowerCase();
      const user = (state.users || []).find((u) => u.email.toLowerCase() === normalized);
      if (!user || !verifyPasswordSync(password, user.passwordHash)) {
        throw new Error('Invalid email or password. Please check your credentials.');
      }
      if (user.status !== 'Active') {
        throw new Error('This account is suspended. Please contact an administrator.');
      }
      setStoredSessionUserId(user.id);
      return sanitizeUser(user);
    },

    async register(payload) {
      const email = String(payload.email || '').trim().toLowerCase();
      if (!email || !payload.password || !payload.name || !payload.role) {
        throw new Error('Name, email, password, and role are required.');
      }
      if (!Object.values(ROLES).includes(payload.role) || payload.role === ROLES.ADMIN) {
        throw new Error('Selected registration role is not allowed.');
      }

      let createdUser = null;
      updateStore((state) => {
        if ((state.users || []).some((u) => u.email.toLowerCase() === email)) {
          throw new Error('An account with this email already exists.');
        }

        const nowIso = new Date().toISOString();
        const userId = generateNextId(state.users, 'USR');
        const city = payload.city || 'Bengaluru';
        const coords = CITY_COORDINATES[city] || CITY_COORDINATES.Bengaluru;
        let linkedEntityId = userId;
        let nextState = { ...state };

        if (payload.role === ROLES.DONOR) {
          const ageNum = Number(payload.age);
          if (!ageNum || ageNum < 18 || ageNum > 65) {
            throw new Error('Donor registration requires age between 18 and 65.');
          }
          if (!payload.bloodGroup) {
            throw new Error('Blood group is required for donor registration.');
          }
          const donorId = generateNextId(state.donors, 'DON');
          linkedEntityId = donorId;
          const donorRecord = {
            id: donorId,
            userId,
            name: payload.name.trim(),
            email,
            phone: payload.phone || '+91 90000 00000',
            age: ageNum,
            gender: payload.gender || 'Prefer not to say',
            bloodGroup: payload.bloodGroup,
            city,
            area: payload.area || city,
            postalCode: payload.postalCode || '560001',
            lat: coords.lat + (Math.random() - 0.5) * 0.02,
            lng: coords.lng + (Math.random() - 0.5) * 0.02,
            available: Boolean(payload.available ?? true),
            lastDonationDate: payload.lastDonationDate || null,
            preferredContactMethod: payload.preferredContactMethod || 'In-App Notification',
            consentToContact: Boolean(payload.consentToContact),
            privacyShowApproximateArea: true,
            responseRateScore: 8,
            registeredAt: nowIso,
          };
          nextState.donors = [...state.donors, donorRecord];
        } else if (payload.role === ROLES.PATIENT) {
          const patientId = generateNextId(state.patients, 'PAT');
          linkedEntityId = patientId;
          nextState.patients = [
            ...state.patients,
            {
              id: patientId,
              userId,
              name: payload.name.trim(),
              email,
              phone: payload.phone || '+91 90000 00000',
              city,
              area: payload.area || city,
              relation: payload.relation || 'Self',
              registeredAt: nowIso,
            },
          ];
        } else if (payload.role === ROLES.BLOOD_BANK) {
          const bbId = generateNextId(state.bloodBanks, 'BB');
          linkedEntityId = bbId;
          nextState.bloodBanks = [
            ...state.bloodBanks,
            {
              id: bbId,
              userId,
              name: payload.organizationName || payload.name.trim(),
              email,
              phone: payload.phone || '+91 90000 00000',
              city,
              area: payload.area || city,
              address: payload.address || `${payload.area || city}, ${city}`,
              lat: coords.lat,
              lng: coords.lng,
              website: payload.website || '',
              category: payload.category || 'Licensed Blood Centre',
              open24x7: true,
              componentSeparation: true,
            },
          ];
        } else if (payload.role === ROLES.HOSPITAL) {
          const hosId = generateNextId(state.hospitals, 'HOS');
          linkedEntityId = hosId;
          nextState.hospitals = [
            ...state.hospitals,
            {
              id: hosId,
              userId,
              name: payload.organizationName || payload.name.trim(),
              email,
              phone: payload.phone || '+91 90000 00000',
              city,
              area: payload.area || city,
              address: payload.address || `${payload.area || city}, ${city}`,
              lat: coords.lat,
              lng: coords.lng,
              website: payload.website || '',
              emergencyDesk: true,
            },
          ];
        } else if (payload.role === ROLES.VOLUNTEER) {
          const volId = generateNextId(state.volunteers, 'VOL');
          linkedEntityId = volId;
          nextState.volunteers = [
            ...state.volunteers,
            {
              id: volId,
              userId,
              name: payload.name.trim(),
              email,
              phone: payload.phone || '+91 90000 00000',
              city,
              area: payload.area || city,
              available: true,
              focusArea: payload.focusArea || 'Community Outreach & Desk Support',
              coordinationsCompleted: 0,
              badges: ['New Volunteer'],
            },
          ];
        }

        const newUser = {
          id: userId,
          name: payload.name.trim(),
          email,
          role: payload.role,
          linkedEntityId,
          city,
          status: 'Active',
          passwordHash: hashPasswordSync(payload.password),
          createdAt: nowIso,
        };
        createdUser = sanitizeUser(newUser);
        nextState.users = [...state.users, newUser];
        nextState.notifications = createNotificationItem(
          nextState,
          userId,
          'Welcome to Pomegranate',
          `Your ${payload.role.replace('_', ' ')} workspace is ready.`,
          'donation_update',
          linkedEntityId
        );
        nextState.adminLogs = appendAdminLog(
          nextState,
          createdUser,
          'USER_REGISTERED',
          'users',
          userId,
          `Registered ${payload.role} account (${linkedEntityId}).`
        );
        return nextState;
      });

      setStoredSessionUserId(createdUser.id);
      return createdUser;
    },

    async logout() {
      setStoredSessionUserId(null);
      return true;
    },
  },

  donorService: {
    async listDonors(viewer = null) {
      const state = loadStore();
      const actor = viewer || getAuthenticatedActor(state);
      return (state.donors || []).map((d) => {
        const isSelfOrAdmin =
          actor && (actor.role === ROLES.ADMIN || actor.linkedEntityId === d.id);
        if (isSelfOrAdmin) return d;
        return {
          ...d,
          name: publicDonorDisplayName(d.name, d.id),
          phone: maskPhone(d.phone),
          email: maskEmail(d.email),
        };
      });
    },

    async getDonorById(donorId, viewer = null) {
      const state = loadStore();
      const actor = viewer || getAuthenticatedActor(state);
      const donor = (state.donors || []).find((d) => d.id === donorId);
      if (!donor) return null;
      const isSelfOrAdmin =
        actor && (actor.role === ROLES.ADMIN || actor.linkedEntityId === donor.id);
      if (isSelfOrAdmin) return donor;
      return {
        ...donor,
        name: publicDonorDisplayName(donor.name, donor.id),
        phone: maskPhone(donor.phone),
        email: maskEmail(donor.email),
      };
    },

    async findMatchingDonors(filters = {}, requestId = null) {
      const state = loadStore();
      const actor = getAuthenticatedActor(state);
      const req = requestId
        ? (state.bloodRequests || []).find((r) => r.id === requestId) || null
        : null;
      return searchAndRankDonors(state.donors || [], filters, req, actor);
    },

    async updateDonorProfile(donorId, updates) {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'DONOR_MANAGE_OWN_PROFILE');
        if (actor.role !== ROLES.ADMIN && actor.linkedEntityId !== donorId) {
          throw new Error('Donors may only update their own profile.');
        }
        const donors = (state.donors || []).map((d) => {
          if (d.id !== donorId) return d;
          updated = {
            ...d,
            ...updates,
            id: d.id,
            userId: d.userId,
          };
          return updated;
        });
        if (!updated) throw new Error('Donor profile not found.');
        return {
          ...state,
          donors,
          adminLogs: appendAdminLog(
            state,
            actor,
            'DONOR_PROFILE_UPDATED',
            'donors',
            donorId,
            `Updated donor profile for ${donorId}.`
          ),
        };
      });
      return updated;
    },

    async toggleAvailability(donorId, available) {
      return localAdapter.donorService.updateDonorProfile(donorId, {
        available: Boolean(available),
      });
    },

    async recordDonation(payload) {
      let createdDonation = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'DONOR_RECORD_DONATION');
        if (actor.role === ROLES.DONOR && actor.linkedEntityId !== payload.donorId) {
          throw new Error('Donors may only record their own donations.');
        }

        const donor = (state.donors || []).find((d) => d.id === payload.donorId);
        if (!donor) throw new Error('Target donor not found.');

        const donationDate = payload.date || new Date().toISOString();
        const nextEligibleDate = addDaysISO(donationDate, 90);
        const donationId = generateNextId(state.donations, 'DN');
        createdDonation = {
          id: donationId,
          donorId: donor.id,
          bloodBankId: payload.bloodBankId || 'BB-001',
          bloodGroup: donor.bloodGroup,
          units: Number(payload.units || 1),
          date: donationDate,
          nextEligibleDate,
          city: payload.city || donor.city,
          requestId: payload.requestId || null,
          certificateCode: `POM-CERT-${donationId.split('-')[1]}`,
          note: payload.note || 'Recorded voluntary donation',
        };

        const donors = (state.donors || []).map((d) =>
          d.id === donor.id
            ? {
                ...d,
                lastDonationDate:
                  !d.lastDonationDate || new Date(donationDate) > new Date(d.lastDonationDate)
                    ? donationDate
                    : d.lastDonationDate,
              }
            : d
        );

        let nextState = {
          ...state,
          donors,
          donations: [createdDonation, ...(state.donations || [])],
        };
        nextState.achievements = syncAchievementsForDonor(nextState, donor.id, donationDate);

        const donorUserId = findUserIdForEntity(nextState, donor.id);
        if (donorUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            donorUserId,
            'Donation Record Added',
            `Recorded ${createdDonation.units} unit (${donor.bloodGroup}) on ${donationDate.slice(0, 10)}. Follow medical guidance for recovery spacing.`,
            'donation_update',
            donationId
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          'DONATION_RECORDED',
          'donations',
          donationId,
          `Recorded donation ${donationId} for ${donor.id}.`
        );
        return nextState;
      });
      return createdDonation;
    },

    async getDonorHistoryAndBadges(donorId) {
      const state = loadStore();
      const donations = (state.donations || []).filter((d) => d.donorId === donorId);
      const unlocked = (state.achievements || []).filter((a) => a.donorId === donorId);
      return {
        donations,
        unlocked,
        tiers: ACHIEVEMENT_TIERS.map((tier) => {
          const match = unlocked.find((u) => u.badge === tier.key);
          return {
            ...tier,
            unlocked: Boolean(match) || donations.length >= tier.minDonations,
            unlockedAt: match?.unlockedAt || null,
            progress: Math.min(100, Math.round((donations.length / tier.minDonations) * 100)),
          };
        }),
      };
    },
  },

  requestService: {
    async listRequests() {
      const state = loadStore();
      return state.bloodRequests || [];
    },

    async getPublicCommunityBoard() {
      const state = loadStore();
      return (state.bloodRequests || []).map((r) => ({
        id: r.id,
        bloodGroup: r.bloodGroup,
        city: r.city,
        urgency: r.urgency,
        unitsRequired: r.unitsRequired,
        status: r.status,
      }));
    },

    async getRequestById(requestId) {
      const state = loadStore();
      return (state.bloodRequests || []).find((r) => r.id === requestId) || null;
    },

    async checkDuplicates(draft) {
      const state = loadStore();
      return findLikelyDuplicateRequests(state.bloodRequests || [], draft);
    },

    async createRequest(payload) {
      let created = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'REQUEST_CREATE');

        if (!payload.bloodGroup || !payload.hospitalName || !payload.city) {
          throw new Error('Blood group, hospital name, and city are required.');
        }

        const nowIso = new Date().toISOString();
        const reqId = generateNextId(state.bloodRequests, 'REQ');
        const hospitalMatch = (state.hospitals || []).find(
          (h) =>
            h.id === payload.hospitalId ||
            h.name.toLowerCase() === String(payload.hospitalName).toLowerCase()
        );
        const coords = hospitalMatch
          ? { lat: hospitalMatch.lat, lng: hospitalMatch.lng }
          : CITY_COORDINATES[payload.city] || CITY_COORDINATES.Bengaluru;

        const patientId =
          actor.role === ROLES.PATIENT ? actor.linkedEntityId : payload.patientId || 'PAT-001';

        const initialStatus = payload.isEmergencySos ? 'Searching for Donors' : 'Submitted';
        const history = [
          {
            status: 'Submitted',
            at: nowIso,
            actorId: actor.id,
            actorRole: actor.role,
            note: payload.isEmergencySos ? 'Emergency SOS request submitted' : 'Request submitted',
          },
        ];
        if (initialStatus === 'Searching for Donors') {
          history.push({
            status: 'Searching for Donors',
            at: nowIso,
            actorId: actor.id,
            actorRole: actor.role,
            note: 'Immediate donor discovery initiated',
          });
        }

        created = {
          id: reqId,
          patientId,
          hospitalId: hospitalMatch?.id || payload.hospitalId || 'HOS-001',
          hospitalName: payload.hospitalName.trim(),
          bloodGroup: payload.bloodGroup,
          unitsRequired: Math.max(1, Number(payload.unitsRequired || 1)),
          urgency: payload.urgency || 'Urgent',
          city: payload.city,
          area: payload.area || hospitalMatch?.area || payload.city,
          lat: coords.lat,
          lng: coords.lng,
          requiredBy: payload.requiredBy || addDaysISO(nowIso, 2),
          contactMethod: payload.contactMethod || 'In-App & Phone',
          notes: payload.notes || '',
          status: initialStatus,
          createdAt: nowIso,
          donorResponses: [],
          volunteerActions: [],
          backupRequested: false,
          statusHistory: history,
        };

        let nextState = {
          ...state,
          bloodRequests: [created, ...(state.bloodRequests || [])],
        };

        // Notify matching ready donors in the same city
        const matches = searchAndRankDonors(
          nextState.donors || [],
          { city: created.city, bloodGroup: created.bloodGroup },
          created,
          actor
        );
        for (const m of matches.slice(0, 3)) {
          const donorUserId = findUserIdForEntity(nextState, m.id);
          if (donorUserId) {
            nextState.notifications = createNotificationItem(
              nextState,
              donorUserId,
              `${created.urgency} ${created.bloodGroup} Request (${created.id})`,
              `${created.hospitalName} (${created.city}) requested ${created.unitsRequired} unit(s). Open dashboard to respond.`,
              'matching_request',
              created.id
            );
          }
        }

        // Notify hospital coordinators in city
        const hospUserId = findUserIdForEntity(nextState, created.hospitalId);
        if (hospUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            hospUserId,
            `New Request Assigned (${created.id})`,
            `${created.bloodGroup} · ${created.unitsRequired} unit(s) · ${created.urgency}`,
            'emergency_update',
            created.id
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          'REQUEST_CREATED',
          'bloodRequests',
          reqId,
          `Created ${created.urgency} request ${reqId} (${created.bloodGroup}, ${created.city}).`
        );
        return nextState;
      });
      return created;
    },

    async updateRequestStatus(requestId, nextStatus, note = '') {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        if (nextStatus === 'Cancelled') {
          assertAuthorized(actor, 'REQUEST_CANCEL');
        } else {
          assertAuthorized(actor, 'REQUEST_ADVANCE_STATUS');
        }

        const existing = (state.bloodRequests || []).find((r) => r.id === requestId);
        if (!existing) throw new Error('Request not found.');

        if (
          nextStatus === 'Cancelled' &&
          actor.role === ROLES.PATIENT &&
          existing.patientId !== actor.linkedEntityId
        ) {
          throw new Error('Patients may only cancel their own requests.');
        }

        const allowed = ALLOWED_STATUS_TRANSITIONS[existing.status] || [];
        if (!allowed.includes(nextStatus)) {
          throw new Error(
            `Invalid status transition from "${existing.status}" to "${nextStatus}".`
          );
        }

        const nowIso = new Date().toISOString();
        updated = {
          ...existing,
          status: nextStatus,
          statusHistory: [
            ...(existing.statusHistory || []),
            {
              status: nextStatus,
              at: nowIso,
              actorId: actor.id,
              actorRole: actor.role,
              note: note || `Status updated to ${nextStatus}`,
            },
          ],
        };

        let nextState = {
          ...state,
          bloodRequests: state.bloodRequests.map((r) => (r.id === requestId ? updated : r)),
        };

        const patientUserId = findUserIdForEntity(nextState, existing.patientId);
        if (patientUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            patientUserId,
            `Request ${requestId} → ${nextStatus}`,
            note || `${existing.bloodGroup} request at ${existing.hospitalName} is now ${nextStatus}.`,
            'status_update',
            requestId
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          'REQUEST_STATUS_UPDATED',
          'bloodRequests',
          requestId,
          `${existing.status} → ${nextStatus}${note ? `: ${note}` : ''}`
        );
        return nextState;
      });
      return updated;
    },

    async respondAsDonor(requestId, responseStatus, note = '') {
      if (!['accepted', 'declined'].includes(responseStatus)) {
        throw new Error('Donor response must be "accepted" or "declined".');
      }
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'DONOR_RESPOND_TO_REQUEST');

        const donor = (state.donors || []).find((d) => d.id === actor.linkedEntityId);
        if (!donor) throw new Error('Linked donor profile not found.');

        const existing = (state.bloodRequests || []).find((r) => r.id === requestId);
        if (!existing) throw new Error('Request not found.');
        if (['Fulfilled', 'Cancelled', 'Expired'].includes(existing.status)) {
          throw new Error(`Cannot respond to a ${existing.status} request.`);
        }
        if (existing.bloodGroup === 'Bombay (hh)' && donor.bloodGroup !== 'Bombay (hh)' && responseStatus === 'accepted') {
          throw new Error('Ordinary blood groups cannot accept Bombay (hh) requests.');
        }

        const nowIso = new Date().toISOString();
        const others = (existing.donorResponses || []).filter((r) => r.donorId !== donor.id);
        const nextResponses = [
          ...others,
          {
            donorId: donor.id,
            status: responseStatus,
            updatedAt: nowIso,
            note: note || (responseStatus === 'accepted' ? 'Donor consented to coordinate' : 'Declined by donor'),
          },
        ];

        let nextStatus = existing.status;
        const nextHistory = [...(existing.statusHistory || [])];
        if (
          responseStatus === 'accepted' &&
          ['Submitted', 'Searching for Donors', 'Donors Notified'].includes(existing.status)
        ) {
          nextStatus = 'Responses Received';
          nextHistory.push({
            status: 'Responses Received',
            at: nowIso,
            actorId: actor.id,
            actorRole: actor.role,
            note: `Donor ${donor.id} accepted and consented to contact`,
          });
        }

        updated = {
          ...existing,
          status: nextStatus,
          donorResponses: nextResponses,
          statusHistory: nextHistory,
        };

        let nextState = {
          ...state,
          bloodRequests: state.bloodRequests.map((r) => (r.id === requestId ? updated : r)),
        };

        const patientUserId = findUserIdForEntity(nextState, existing.patientId);
        if (patientUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            patientUserId,
            `Donor ${responseStatus === 'accepted' ? 'Accepted' : 'Declined'} (${requestId})`,
            responseStatus === 'accepted'
              ? `Donor ${donor.id} accepted ${requestId}. Contact details are now unlocked for coordination.`
              : `Donor ${donor.id} declined ${requestId}.`,
            'donor_response',
            requestId
          );
        }

        const hospUserId = findUserIdForEntity(nextState, existing.hospitalId);
        if (hospUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            hospUserId,
            `Donor Response on ${requestId}`,
            `${donor.id} (${donor.bloodGroup}) ${responseStatus} coordination.`,
            'donor_response',
            requestId
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          `DONOR_${responseStatus.toUpperCase()}`,
          'bloodRequests',
          requestId,
          `${donor.id} ${responseStatus} ${requestId}.`
        );
        return nextState;
      });
      return updated;
    },

    async requestBackupAssistance(requestId, actionType = 'blood_bank_and_volunteers') {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        if (!actor) throw new Error('Please sign in to trigger backup assistance.');

        const existing = (state.bloodRequests || []).find((r) => r.id === requestId);
        if (!existing) throw new Error('Request not found.');

        const nowIso = new Date().toISOString();
        updated = {
          ...existing,
          backupRequested: true,
          volunteerActions: [
            ...(existing.volunteerActions || []),
            {
              volunteerId: actor.linkedEntityId || actor.id,
              action: `Backup escalation triggered (${actionType})`,
              at: nowIso,
            },
          ],
        };

        let nextState = {
          ...state,
          bloodRequests: state.bloodRequests.map((r) => (r.id === requestId ? updated : r)),
        };

        // Notify city volunteers and partner blood banks
        const volunteerUserIds = (state.users || [])
          .filter((u) => u.role === ROLES.VOLUNTEER)
          .map((u) => u.id);
        for (const vid of volunteerUserIds) {
          nextState.notifications = createNotificationItem(
            nextState,
            vid,
            `Backup Volunteer Call (${requestId})`,
            `Non-medical coordination & outreach requested for ${existing.bloodGroup} in ${existing.city}.`,
            'emergency_update',
            requestId
          );
        }

        const bbUsers = (state.users || []).filter((u) => u.role === ROLES.BLOOD_BANK);
        for (const bbu of bbUsers) {
          nextState.notifications = createNotificationItem(
            nextState,
            bbu.id,
            `Backup Blood Bank Check (${requestId})`,
            `Hospital ${existing.hospitalName} requested backup stock review for ${existing.bloodGroup}.`,
            'emergency_update',
            requestId
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          'BACKUP_ASSISTANCE_TRIGGERED',
          'bloodRequests',
          requestId,
          `Backup escalation (${actionType}) triggered for ${requestId}.`
        );
        return nextState;
      });
      return updated;
    },

    async addVolunteerAction(requestId, actionText) {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'VOLUNTEER_ACT_NON_MEDICAL');
        const existing = (state.bloodRequests || []).find((r) => r.id === requestId);
        if (!existing) throw new Error('Request not found.');

        const nowIso = new Date().toISOString();
        updated = {
          ...existing,
          volunteerActions: [
            ...(existing.volunteerActions || []),
            {
              volunteerId: actor.linkedEntityId || actor.id,
              action: actionText.trim(),
              at: nowIso,
            },
          ],
        };

        const volunteers = (state.volunteers || []).map((v) =>
          v.id === actor.linkedEntityId
            ? { ...v, coordinationsCompleted: (v.coordinationsCompleted || 0) + 1 }
            : v
        );

        let nextState = {
          ...state,
          volunteers,
          bloodRequests: state.bloodRequests.map((r) => (r.id === requestId ? updated : r)),
        };

        const patientUserId = findUserIdForEntity(nextState, existing.patientId);
        if (patientUserId) {
          nextState.notifications = createNotificationItem(
            nextState,
            patientUserId,
            `Volunteer Support Update (${requestId})`,
            actionText.trim(),
            'emergency_update',
            requestId
          );
        }

        nextState.adminLogs = appendAdminLog(
          nextState,
          actor,
          'VOLUNTEER_COORDINATION',
          'bloodRequests',
          requestId,
          actionText.trim()
        );
        return nextState;
      });
      return updated;
    },

    async cancelRequest(requestId, reason = 'Cancelled by requester') {
      return localAdapter.requestService.updateRequestStatus(requestId, 'Cancelled', reason);
    },
  },

  notificationService: {
    async listNotificationsForUser(userId) {
      const state = loadStore();
      return (state.notifications || []).filter((n) => n.userId === userId);
    },

    async getUnreadCount(userId) {
      const state = loadStore();
      return (state.notifications || []).filter((n) => n.userId === userId && !n.read).length;
    },

    async markAsRead(notificationId) {
      updateStore((state) => ({
        ...state,
        notifications: (state.notifications || []).map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
      return true;
    },

    async markAllAsRead(userId) {
      updateStore((state) => ({
        ...state,
        notifications: (state.notifications || []).map((n) =>
          n.userId === userId ? { ...n, read: true } : n
        ),
      }));
      return true;
    },
  },

  analyticsService: {
    async getPlatformSummary() {
      const state = loadStore();
      const donors = state.donors || [];
      const requests = state.bloodRequests || [];
      const donations = state.donations || [];
      const volunteers = state.volunteers || [];

      const fulfilled = requests.filter((r) => r.status === 'Fulfilled').length;
      const coordinated = requests.filter((r) =>
        ['Responses Received', 'Assistance Coordinated', 'Fulfilled'].includes(r.status)
      ).length;
      const activeRequests = requests.filter(
        (r) => !['Fulfilled', 'Cancelled', 'Expired'].includes(r.status)
      ).length;
      const completionRate = requests.length
        ? Math.round((fulfilled / requests.length) * 100)
        : 0;

      return {
        totalDonors: donors.length,
        availableDonors: donors.filter((d) => d.available && d.consentToContact).length,
        totalRequests: requests.length,
        activeRequests,
        coordinatedRequests: coordinated,
        fulfilledRequests: fulfilled,
        recordedDonations: donations.length,
        activeVolunteers: volunteers.filter((v) => v.available).length,
        completionRate,
        totalBloodBanks: (state.bloodBanks || []).length,
        totalHospitals: (state.hospitals || []).length,
      };
    },

    async getBloodGroupDistribution() {
      const state = loadStore();
      const counts = new Map();
      for (const d of state.donors || []) {
        counts.set(d.bloodGroup, (counts.get(d.bloodGroup) || 0) + 1);
      }
      return Array.from(counts.entries()).map(([bloodGroup, donors]) => ({
        bloodGroup,
        donors,
      }));
    },

    async getCityActivity() {
      const state = loadStore();
      const cities = new Set([
        ...(state.donors || []).map((d) => d.city),
        ...(state.bloodRequests || []).map((r) => r.city),
      ]);
      return Array.from(cities).map((city) => ({
        city,
        donors: (state.donors || []).filter((d) => d.city === city).length,
        requests: (state.bloodRequests || []).filter((r) => r.city === city).length,
        donations: (state.donations || []).filter((dn) => dn.city === city).length,
      }));
    },

    async getMonthlyActivity() {
      const state = loadStore();
      const buckets = new Map();
      const addPoint = (iso, field) => {
        if (!iso) return;
        const key = String(iso).slice(0, 7);
        const cur = buckets.get(key) || { month: key, donations: 0, requests: 0 };
        cur[field] += 1;
        buckets.set(key, cur);
      };
      for (const d of state.donations || []) addPoint(d.date, 'donations');
      for (const r of state.bloodRequests || []) addPoint(r.createdAt, 'requests');
      return Array.from(buckets.values()).sort((a, b) => a.month.localeCompare(b.month));
    },

    async getBloodBanks() {
      return loadStore().bloodBanks || [];
    },

    async getHospitals() {
      return loadStore().hospitals || [];
    },

    async getBloodInventory() {
      const state = loadStore();
      const bankMap = new Map((state.bloodBanks || []).map((b) => [b.id, b]));
      return (state.bloodInventory || []).map((item) => ({
        ...item,
        bloodBankName: bankMap.get(item.bloodBankId)?.name || item.bloodBankId,
        city: bankMap.get(item.bloodBankId)?.city || '',
      }));
    },

    async updateInventoryItem(inventoryId, unitsAvailable) {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'BLOOD_BANK_MANAGE_INVENTORY');
        const units = Math.max(0, Number(unitsAvailable || 0));
        const status = units === 0 ? 'Not Recorded' : units <= 2 ? 'Low Stock' : 'Available';
        const nowIso = new Date().toISOString();
        const bloodInventory = (state.bloodInventory || []).map((item) => {
          if (item.id !== inventoryId) return item;
          if (actor.role === ROLES.BLOOD_BANK && item.bloodBankId !== actor.linkedEntityId) {
            throw new Error('Blood banks can only update their own stock entries.');
          }
          updated = {
            ...item,
            unitsAvailable: units,
            status,
            publishedByDesk: true,
            updatedAt: nowIso,
          };
          return updated;
        });
        if (!updated) throw new Error('Inventory item not found.');
        return {
          ...state,
          bloodInventory,
          adminLogs: appendAdminLog(
            state,
            actor,
            'INVENTORY_UPDATED',
            'bloodInventory',
            inventoryId,
            `Updated inventory ${inventoryId} to ${units} units (${status}).`
          ),
        };
      });
      return updated;
    },

    async upsertInventoryGroup(bloodBankId, bloodGroup, unitsAvailable) {
      let saved = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'BLOOD_BANK_MANAGE_INVENTORY');
        if (actor.role === ROLES.BLOOD_BANK && bloodBankId !== actor.linkedEntityId) {
          throw new Error('Blood banks can only manage their own stock entries.');
        }
        const units = Math.max(0, Number(unitsAvailable || 0));
        const status = units === 0 ? 'Not Recorded' : units <= 2 ? 'Low Stock' : 'Available';
        const nowIso = new Date().toISOString();
        const existing = (state.bloodInventory || []).find(
          (item) => item.bloodBankId === bloodBankId && item.bloodGroup === bloodGroup
        );
        let bloodInventory;
        if (existing) {
          saved = {
            ...existing,
            unitsAvailable: units,
            status,
            publishedByDesk: true,
            updatedAt: nowIso,
          };
          bloodInventory = state.bloodInventory.map((item) =>
            item.id === existing.id ? saved : item
          );
        } else {
          const id = generateNextId(state.bloodInventory, 'INV');
          saved = {
            id,
            bloodBankId,
            bloodGroup,
            unitsAvailable: units,
            status,
            publishedByDesk: true,
            updatedAt: nowIso,
          };
          bloodInventory = [...(state.bloodInventory || []), saved];
        }
        return {
          ...state,
          bloodInventory,
          adminLogs: appendAdminLog(
            state,
            actor,
            'INVENTORY_UPDATED',
            'bloodInventory',
            saved.id,
            `Published ${bloodGroup} stock (${units} units, ${status}) for ${bloodBankId}.`
          ),
        };
      });
      return saved;
    },

    async getVolunteers() {
      return loadStore().volunteers || [];
    },

    async toggleVolunteerAvailability(volunteerId, available) {
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'VOLUNTEER_ACT_NON_MEDICAL');
        if (actor.role === ROLES.VOLUNTEER && actor.linkedEntityId !== volunteerId) {
          throw new Error('Volunteers may only update their own availability.');
        }
        const volunteers = (state.volunteers || []).map((v) => {
          if (v.id !== volunteerId) return v;
          updated = { ...v, available: Boolean(available) };
          return updated;
        });
        return { ...state, volunteers };
      });
      return updated;
    },

    async getRareNetworkData() {
      const state = loadStore();
      return {
        rareDonors: state.rareDonors || [],
        rareRequests: (state.bloodRequests || []).filter((r) => r.bloodGroup === 'Bombay (hh)'),
      };
    },

    async getPublicContent() {
      const state = loadStore();
      return {
        faqs: state.faqs || [],
        awarenessArticles: state.awarenessArticles || [],
        successStories: state.successStories || [],
      };
    },

    async submitContactForm(payload) {
      if (!payload.name || !payload.email || !payload.message) {
        throw new Error('Name, email, and message are required.');
      }
      let saved = null;
      updateStore((state) => {
        saved = {
          id: `MSG-${String((state.contactSubmissions || []).length + 1).padStart(3, '0')}`,
          name: payload.name.trim(),
          email: payload.email.trim(),
          topic: payload.topic || 'General Inquiry',
          message: payload.message.trim(),
          submittedAt: new Date().toISOString(),
          status: 'Received',
        };
        return {
          ...state,
          contactSubmissions: [saved, ...(state.contactSubmissions || [])],
        };
      });
      return saved;
    },
  },

  userService: {
    async listAllUsers() {
      const state = loadStore();
      const actor = getAuthenticatedActor(state);
      assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
      return (state.users || []).map(sanitizeUser);
    },

    async updateUserStatus(userId, nextStatus) {
      if (!['Active', 'Suspended'].includes(nextStatus)) {
        throw new Error('Invalid account status.');
      }
      let updated = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
        if (actor.id === userId && nextStatus === 'Suspended') {
          throw new Error('Administrators cannot suspend their own active session.');
        }
        const users = (state.users || []).map((u) => {
          if (u.id !== userId) return u;
          updated = sanitizeUser({ ...u, status: nextStatus });
          return { ...u, status: nextStatus };
        });
        if (!updated) throw new Error('User not found.');
        return {
          ...state,
          users,
          adminLogs: appendAdminLog(
            state,
            actor,
            'USER_STATUS_CHANGED',
            'users',
            userId,
            `Changed user ${userId} status to ${nextStatus}.`
          ),
        };
      });
      return updated;
    },

    async getAdminLogs() {
      const state = loadStore();
      const actor = getAuthenticatedActor(state);
      assertAuthorized(actor, 'ADMIN_MANAGE_USERS');
      return state.adminLogs || [];
    },

    async upsertArticle(article) {
      let saved = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
        const existing = (state.awarenessArticles || []).find((a) => a.id === article.id);
        if (existing) {
          saved = { ...existing, ...article };
          return {
            ...state,
            awarenessArticles: state.awarenessArticles.map((a) => (a.id === existing.id ? saved : a)),
            adminLogs: appendAdminLog(state, actor, 'ARTICLE_UPDATED', 'awarenessArticles', saved.id, `Updated article "${saved.title}".`),
          };
        }
        const id = generateNextId(state.awarenessArticles, 'ART');
        saved = {
          id,
          title: article.title,
          category: article.category || 'Donation Basics',
          summary: article.summary,
          content: article.content,
        };
        return {
          ...state,
          awarenessArticles: [saved, ...(state.awarenessArticles || [])],
          adminLogs: appendAdminLog(state, actor, 'ARTICLE_CREATED', 'awarenessArticles', id, `Published article "${saved.title}".`),
        };
      });
      return saved;
    },

    async deleteArticle(articleId) {
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
        return {
          ...state,
          awarenessArticles: (state.awarenessArticles || []).filter((a) => a.id !== articleId),
          adminLogs: appendAdminLog(state, actor, 'ARTICLE_DELETED', 'awarenessArticles', articleId, `Removed article ${articleId}.`),
        };
      });
      return true;
    },

    async upsertFaq(faq) {
      let saved = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
        const existing = (state.faqs || []).find((f) => f.id === faq.id);
        if (existing) {
          saved = { ...existing, ...faq };
          return {
            ...state,
            faqs: state.faqs.map((f) => (f.id === existing.id ? saved : f)),
            adminLogs: appendAdminLog(state, actor, 'FAQ_UPDATED', 'faqs', saved.id, `Updated FAQ ${saved.id}.`),
          };
        }
        const id = generateNextId(state.faqs, 'FAQ');
        saved = {
          id,
          category: faq.category || 'General',
          question: faq.question,
          answer: faq.answer,
        };
        return {
          ...state,
          faqs: [saved, ...(state.faqs || [])],
          adminLogs: appendAdminLog(state, actor, 'FAQ_CREATED', 'faqs', id, `Added FAQ ${id}.`),
        };
      });
      return saved;
    },

    async deleteFaq(faqId) {
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MANAGE_CONTENT');
        return {
          ...state,
          faqs: (state.faqs || []).filter((f) => f.id !== faqId),
          adminLogs: appendAdminLog(state, actor, 'FAQ_DELETED', 'faqs', faqId, `Deleted FAQ ${faqId}.`),
        };
      });
      return true;
    },

    async exportDatasetRows(datasetKey) {
      const state = loadStore();
      const actor = getAuthenticatedActor(state);
      assertAuthorized(actor, 'ADMIN_EXPORT_DATA');
      const rows = state[datasetKey];
      if (!Array.isArray(rows)) {
        throw new Error(`Unknown dataset "${datasetKey}".`);
      }
      updateStore((s) => ({
        ...s,
        adminLogs: appendAdminLog(
          s,
          actor,
          'CSV_EXPORTED',
          datasetKey,
          datasetKey,
          `Exported ${rows.length} rows of ${datasetKey} to CSV.`
        ),
      }));
      return datasetKey === 'users' ? rows.map(sanitizeUser) : rows;
    },
  },

  maintenanceService: {
    async restoreSnapshot() {
      let restoredState = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MAINTENANCE');
        const seed = createSeedState();
        const mergeById = (seedArr, currentArr) => {
          const map = new Map((currentArr || []).map((item) => [item.id, item]));
          for (const sItem of seedArr) {
            if (!map.has(sItem.id)) {
              map.set(sItem.id, sItem);
            } else {
              map.set(sItem.id, sItem);
            }
          }
          return Array.from(map.values());
        };

        const merged = {
          ...state,
          version: STORE_VERSION,
          users: mergeById(seed.users, state.users),
          donors: mergeById(seed.donors, state.donors),
          patients: mergeById(seed.patients, state.patients),
          bloodRequests: mergeById(seed.bloodRequests, state.bloodRequests),
          bloodBanks: mergeById(seed.bloodBanks, state.bloodBanks),
          hospitals: mergeById(seed.hospitals, state.hospitals),
          volunteers: mergeById(seed.volunteers, state.volunteers),
          donations: mergeById(seed.donations, state.donations),
          notifications: mergeById(seed.notifications, state.notifications),
          rareDonors: mergeById(seed.rareDonors, state.rareDonors),
          successStories: mergeById(seed.successStories, state.successStories),
          faqs: mergeById(seed.faqs, state.faqs),
          awarenessArticles: mergeById(seed.awarenessArticles, state.awarenessArticles),
          bloodInventory: mergeById(seed.bloodInventory, state.bloodInventory),
          achievements: mergeById(seed.achievements, state.achievements),
          adminLogs: mergeById(seed.adminLogs, state.adminLogs),
        };
        merged.adminLogs = appendAdminLog(
          merged,
          actor,
          'SNAPSHOT_RESTORED',
          'system',
          STORE_VERSION,
          'Restored verified directory and registry snapshot while keeping newly added items.'
        );
        restoredState = merged;
        return merged;
      });
      return restoredState;
    },

    async archiveCommunityRecords() {
      let emptyState = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MAINTENANCE');
        const activeAdminUser = (state.users || []).find((u) => u.id === actor.id);
        emptyState = {
          ...state,
          version: STORE_VERSION,
          users: activeAdminUser ? [activeAdminUser] : [],
          donors: [],
          patients: [],
          bloodRequests: [],
          volunteers: [],
          donations: [],
          notifications: [],
          rareDonors: [],
          successStories: [],
          bloodInventory: [],
          achievements: [],
          contactSubmissions: [],
          // Preserve verified institutional directories & educational guides
          bloodBanks: state.bloodBanks || [],
          hospitals: state.hospitals || [],
          faqs: state.faqs || [],
          awarenessArticles: state.awarenessArticles || [],
          adminLogs: appendAdminLog(
            { adminLogs: [] },
            actor,
            'COMMUNITY_RECORDS_ARCHIVED',
            'system',
            STORE_VERSION,
            'Archived community profiles and requests while preserving verified facility directories.'
          ),
        };
        return emptyState;
      });
      return emptyState;
    },

    async resetBaseline() {
      let resetState = null;
      updateStore((state) => {
        const actor = getAuthenticatedActor(state);
        assertAuthorized(actor, 'ADMIN_MAINTENANCE');
        const freshSeed = createSeedState();
        freshSeed.adminLogs = appendAdminLog(
          freshSeed,
          actor,
          'PLATFORM_BASELINE_RESET',
          'system',
          STORE_VERSION,
          'Performed full platform cache reset to verified baseline.'
        );
        resetState = freshSeed;
        return freshSeed;
      });
      return resetState;
    },
  },
};
