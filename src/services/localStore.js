import { STORE_VERSION, SESSION_KEY, ACTIVE_REQUEST_STATUSES } from '../utils/constants.js';
import { createSeedState } from '../data/seedData.js';

const memoryStorage = new Map();

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return {
    getItem: (k) => (memoryStorage.has(k) ? memoryStorage.get(k) : null),
    setItem: (k, v) => memoryStorage.set(k, String(v)),
    removeItem: (k) => memoryStorage.delete(k),
  };
}

const listeners = new Set();

function sweepExpiredRequests(state, nowIso = new Date().toISOString()) {
  const nowMs = new Date(nowIso).getTime();
  let changed = false;
  const newLogs = [...(state.adminLogs || [])];
  const newNotifications = [...(state.notifications || [])];

  const updatedRequests = (state.bloodRequests || []).map((req) => {
    if (!ACTIVE_REQUEST_STATUSES.includes(req.status)) return req;
    const reqByMs = new Date(req.requiredBy).getTime();
    if (!Number.isNaN(reqByMs) && reqByMs < nowMs) {
      changed = true;
      const entry = {
        status: 'Expired',
        at: nowIso,
        actorId: 'SYSTEM',
        actorRole: 'system',
        note: 'Automatically marked Expired when required-by time passed without fulfilment.',
      };
      newLogs.unshift({
        id: generateNextId(newLogs, 'LOG'),
        actorId: 'SYSTEM',
        actorRole: 'system',
        action: 'REQUEST_EXPIRED_SWEEP',
        targetType: 'bloodRequests',
        targetId: req.id,
        details: `Auto-expired overdue request ${req.id}.`,
        timestamp: nowIso,
      });

      const requesterUser = (state.users || []).find(
        (u) => u.linkedEntityId === req.patientId || u.id === req.patientId
      );
      if (requesterUser) {
        newNotifications.unshift({
          id: generateNextId(newNotifications, 'NTF'),
          userId: requesterUser.id,
          title: `Request ${req.id} Expired`,
          message: `Required-by window elapsed for ${req.bloodGroup} at ${req.hospitalName}.`,
          type: 'status_update',
          relatedId: req.id,
          read: false,
          createdAt: nowIso,
        });
      }

      return {
        ...req,
        status: 'Expired',
        statusHistory: [...(req.statusHistory || []), entry],
      };
    }
    return req;
  });

  if (!changed) return state;
  return {
    ...state,
    bloodRequests: updatedRequests,
    adminLogs: newLogs,
    notifications: newNotifications,
  };
}

export function generateNextId(items, prefix) {
  let maxNum = 0;
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  for (const item of items || []) {
    const match = pattern.exec(String(item?.id || ''));
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function loadStore() {
  const storage = getStorage();
  const raw = storage.getItem(STORE_VERSION);
  if (!raw) {
    const seeded = createSeedState();
    storage.setItem(STORE_VERSION, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== STORE_VERSION || !Array.isArray(parsed.donors)) {
      const seeded = createSeedState();
      storage.setItem(STORE_VERSION, JSON.stringify(seeded));
      return seeded;
    }
    const swept = sweepExpiredRequests(parsed);
    if (swept !== parsed) {
      storage.setItem(STORE_VERSION, JSON.stringify(swept));
    }
    return swept;
  } catch {
    const seeded = createSeedState();
    storage.setItem(STORE_VERSION, JSON.stringify(seeded));
    return seeded;
  }
}

export function saveStore(nextState) {
  const storage = getStorage();
  const stamped = { ...nextState, version: STORE_VERSION };
  storage.setItem(STORE_VERSION, JSON.stringify(stamped));
  listeners.forEach((fn) => fn(stamped));
  return stamped;
}

export function updateStore(updater) {
  const current = loadStore();
  const next = updater(current);
  return saveStore(next);
}

export function subscribeStore(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStoredSessionUserId() {
  const storage = getStorage();
  return storage.getItem(SESSION_KEY) || null;
}

export function setStoredSessionUserId(userId) {
  const storage = getStorage();
  if (!userId) {
    storage.removeItem(SESSION_KEY);
  } else {
    storage.setItem(SESSION_KEY, userId);
  }
}

export function clearMemoryStorageForTests() {
  memoryStorage.clear();
}
