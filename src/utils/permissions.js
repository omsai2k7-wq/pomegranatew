import { ROLES } from './constants.js';

/**
 * Centralized Role-Based Access Control (RBAC) policy enforced in both
 * React route guards and inside the service layer.
 */
export const PERMISSIONS = {
  DONOR_MANAGE_OWN_PROFILE: [ROLES.DONOR, ROLES.ADMIN],
  DONOR_RESPOND_TO_REQUEST: [ROLES.DONOR],
  DONOR_RECORD_DONATION: [ROLES.DONOR, ROLES.BLOOD_BANK, ROLES.HOSPITAL, ROLES.ADMIN],
  REQUEST_CREATE: [ROLES.PATIENT, ROLES.HOSPITAL, ROLES.ADMIN],
  REQUEST_CANCEL: [ROLES.PATIENT, ROLES.ADMIN],
  REQUEST_ADVANCE_STATUS: [ROLES.HOSPITAL, ROLES.BLOOD_BANK, ROLES.ADMIN],
  REQUEST_COORDINATE: [ROLES.HOSPITAL, ROLES.VOLUNTEER, ROLES.BLOOD_BANK, ROLES.ADMIN],
  BLOOD_BANK_MANAGE_INVENTORY: [ROLES.BLOOD_BANK, ROLES.ADMIN],
  BLOOD_BANK_RESPOND_ASSISTANCE: [ROLES.BLOOD_BANK, ROLES.ADMIN],
  VOLUNTEER_ACT_NON_MEDICAL: [ROLES.VOLUNTEER, ROLES.ADMIN],
  ADMIN_MANAGE_USERS: [ROLES.ADMIN],
  ADMIN_MANAGE_CONTENT: [ROLES.ADMIN],
  ADMIN_EXPORT_DATA: [ROLES.ADMIN],
  ADMIN_DEMO_LIFECYCLE: [ROLES.ADMIN],
  VIEW_DONOR_SENSITIVE_CONTACT: [ROLES.PATIENT, ROLES.HOSPITAL, ROLES.BLOOD_BANK, ROLES.ADMIN],
};

export function hasPermission(actor, permission) {
  if (!actor || !actor.role) return false;
  if (actor.status && actor.status !== 'Active') return false;
  const allowed = PERMISSIONS[permission] || [];
  return allowed.includes(actor.role);
}

export function assertAuthorized(actor, permission, customMessage = null) {
  if (!actor) {
    throw new Error('Authentication required for this action.');
  }
  if (actor.status && actor.status !== 'Active') {
    throw new Error('This account is currently suspended. Contact an administrator.');
  }
  if (!hasPermission(actor, permission)) {
    throw new Error(
      customMessage || `Role "${actor.role}" is not permitted to perform "${permission}".`
    );
  }
}
