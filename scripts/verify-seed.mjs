import assert from 'node:assert/strict';
import { createSeedState } from '../src/data/seedData.js';
import {
  SEED_ACCOUNTS,
  FIFTEEN_SEEDED_DATASETS,
  REQUEST_STATUSES,
  ROLES,
} from '../src/utils/constants.js';

const seed = createSeedState();

let totalRecords = 0;
for (const name of FIFTEEN_SEEDED_DATASETS) {
  const list = seed[name];
  assert.ok(Array.isArray(list), `Dataset "${name}" must be an array`);
  assert.equal(list.length, 10, `Dataset "${name}" must have exactly 10 records (got ${list.length})`);
  const ids = new Set(list.map((r) => r.id));
  assert.equal(ids.size, 10, `Dataset "${name}" must have 10 unique IDs`);
  totalRecords += list.length;
}
assert.equal(totalRecords, 150, `Expected 150 total records across 15 datasets, got ${totalRecords}`);

const donorIds = new Set(seed.donors.map((d) => d.id));
const patientIds = new Set(seed.patients.map((p) => p.id));
const hospitalIds = new Set(seed.hospitals.map((h) => h.id));
const bankIds = new Set(seed.bloodBanks.map((b) => b.id));
const userIds = new Set(seed.users.map((u) => u.id));

// Foreign key checks
for (const req of seed.bloodRequests) {
  assert.ok(patientIds.has(req.patientId), `Request ${req.id} references unknown patient ${req.patientId}`);
  assert.ok(hospitalIds.has(req.hospitalId), `Request ${req.id} references unknown hospital ${req.hospitalId}`);
  for (const resp of req.donorResponses || []) {
    assert.ok(donorIds.has(resp.donorId), `Response on ${req.id} references unknown donor ${resp.donorId}`);
  }
  assert.ok(
    new Date(req.createdAt) <= new Date(seed.anchorDate),
    `Request ${req.id} createdAt must be <= anchorDate`
  );
}

for (const dn of seed.donations) {
  assert.ok(donorIds.has(dn.donorId), `Donation ${dn.id} references unknown donor ${dn.donorId}`);
  assert.ok(bankIds.has(dn.bloodBankId), `Donation ${dn.id} references unknown blood bank ${dn.bloodBankId}`);
  assert.ok(
    new Date(dn.date) < new Date(dn.nextEligibleDate),
    `Donation ${dn.id} date must precede nextEligibleDate`
  );
}

for (const ach of seed.achievements) {
  assert.ok(donorIds.has(ach.donorId), `Achievement ${ach.id} references unknown donor ${ach.donorId}`);
}

for (const inv of seed.bloodInventory) {
  assert.ok(bankIds.has(inv.bloodBankId), `Inventory ${inv.id} references unknown bank ${inv.bloodBankId}`);
}

for (const ntf of seed.notifications) {
  assert.ok(userIds.has(ntf.userId), `Notification ${ntf.id} references unknown user ${ntf.userId}`);
}

for (const log of seed.adminLogs) {
  assert.ok(userIds.has(log.actorId), `AdminLog ${log.id} references unknown actor ${log.actorId}`);
}

// Verify all 8 request statuses represented
const presentStatuses = new Set(seed.bloodRequests.map((r) => r.status));
for (const status of REQUEST_STATUSES) {
  assert.ok(presentStatuses.has(status), `Missing seeded request status "${status}"`);
}

// Verify all 6 seeded portal accounts exist & map to valid entity records
for (const acc of SEED_ACCOUNTS) {
  const user = seed.users.find((u) => u.email === acc.email);
  assert.ok(user, `Missing seeded user for ${acc.email}`);
  assert.equal(user.role, acc.role);
  if (acc.role === ROLES.DONOR) assert.ok(donorIds.has(user.linkedEntityId));
  if (acc.role === ROLES.PATIENT) assert.ok(patientIds.has(user.linkedEntityId));
  if (acc.role === ROLES.BLOOD_BANK) assert.ok(bankIds.has(user.linkedEntityId));
  if (acc.role === ROLES.HOSPITAL) assert.ok(hospitalIds.has(user.linkedEntityId));
  if (acc.role === ROLES.VOLUNTEER) assert.ok(seed.volunteers.some((v) => v.id === user.linkedEntityId));
}

console.log('✅ Verified all 15 datasets × 10 records = 150 records, unique IDs, valid foreign keys, logical dates, and all 6 seeded role accounts.');
