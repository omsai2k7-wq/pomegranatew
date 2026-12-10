import { isFirebaseConfigured } from './firebaseConfig.js';
import { localAdapter } from './localAdapter.js';
import { firebaseAdapter } from './firebaseAdapter.js';

export const adapterMode = isFirebaseConfigured() ? 'firebase' : 'local';
const activeAdapter = isFirebaseConfigured() ? firebaseAdapter : localAdapter;

export const authService = activeAdapter.authService;
export const donorService = activeAdapter.donorService;
export const requestService = activeAdapter.requestService;
export const notificationService = activeAdapter.notificationService;
export const analyticsService = activeAdapter.analyticsService;
export const userService = activeAdapter.userService;
export const maintenanceService = activeAdapter.maintenanceService;
