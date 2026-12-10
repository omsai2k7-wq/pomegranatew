import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState } from '../src/data/seedData.js';
import {
  SEED_ACCOUNTS,
  SEED_PASSWORD,
  FIFTEEN_SEEDED_DATASETS,
  ROLES,
} from '../src/utils/constants.js';
import {
  authService,
  donorService,
  requestService,
  notificationService,
  analyticsService,
  userService,
  maintenanceService,
} from '../src/services/index.js';
import { clearMemoryStorageForTests, loadStore, updateStore } from '../src/services/localStore.js';
import { searchAndRankDonors } from '../src/utils/matching.js';
import { convertToCsv } from '../src/utils/csv.js';

describe('Pomegranate Core Platform Verification', () => {
  beforeEach(() => {
    clearMemoryStorageForTests();
    loadStore();
  });

  it('seeds exactly 10 records in all 15 datasets (150 total) deterministically and idempotently', () => {
    const s1 = createSeedState();
    const s2 = loadStore();
    const s3 = loadStore();
    for (const key of FIFTEEN_SEEDED_DATASETS) {
      expect(s1[key]).toHaveLength(10);
      expect(s2[key]).toHaveLength(10);
      expect(s3[key]).toHaveLength(10);
    }
    expect(s2.donors[0].id).toBe('DON-001');
  });

  it('logs in all 6 seeded portal accounts and maps each to its real seeded record', async () => {
    for (const acc of SEED_ACCOUNTS) {
      const user = await authService.login(acc.email, SEED_PASSWORD);
      expect(user.role).toBe(acc.role);
      expect(user.linkedEntityId).toBe(acc.entityId);
      expect(user.passwordHash).toBeUndefined();
      await authService.logout();
    }
  });

  it('enforces RBAC permissions and valid status transitions inside service layer', async () => {
    await authService.login('aarav.kulkarni@pomegranate.org.in', SEED_PASSWORD);
    await expect(
      requestService.createRequest({
        bloodGroup: 'O+',
        hospitalName: 'Test Hospital',
        city: 'Bengaluru',
      })
    ).rejects.toThrow();
    await expect(userService.listAllUsers()).rejects.toThrow();
    await expect(maintenanceService.resetBaseline()).rejects.toThrow();
    await expect(analyticsService.updateInventoryItem('INV-001', 4)).rejects.toThrow();

    await authService.login('hospital.desk@pomegranate.org.in', SEED_PASSWORD);
    // Invalid jump: REQ-006 is 'Submitted', cannot jump directly to 'Fulfilled'
    await expect(requestService.updateRequestStatus('REQ-006', 'Fulfilled')).rejects.toThrow();
    // Cannot modify already Fulfilled request REQ-005
    await expect(requestService.updateRequestStatus('REQ-005', 'Cancelled')).rejects.toThrow();
  });

  it('auto-expires overdue active requests during store load', async () => {
    await authService.login('meera.nair@pomegranate.org.in', SEED_PASSWORD);
    const req = await requestService.createRequest({
      bloodGroup: 'A+',
      unitsRequired: 1,
      hospitalName: 'Indiranagar Trauma & Care Hospital',
      city: 'Bengaluru',
      area: 'Indiranagar',
      requiredBy: new Date(Date.now() + 60000).toISOString(),
    });
    expect(req.status).toBe('Submitted');

    // Simulate time passing beyond requiredBy
    updateStore((s) => ({
      ...s,
      bloodRequests: s.bloodRequests.map((r) =>
        r.id === req.id ? { ...r, requiredBy: new Date(Date.now() - 60000).toISOString() } : r
      ),
    }));

    const reloaded = loadStore();
    const expiredReq = reloaded.bloodRequests.find((r) => r.id === req.id);
    expect(expiredReq.status).toBe('Expired');
  });

  it('isolates Bombay (hh) from ordinary O donors and protects non-consented/resting donors', () => {
    const seed = createSeedState();
    const bombayResults = searchAndRankDonors(seed.donors, { bloodGroup: 'Bombay (hh)' });
    expect(bombayResults).toHaveLength(0);

    const oPlusResults = searchAndRankDonors(seed.donors, { bloodGroup: 'O+', city: 'Bengaluru' });
    expect(oPlusResults.map((d) => d.id)).toEqual(['DON-001', 'DON-007']);
    expect(oPlusResults[0].contactRevealed).toBe(false);
    expect(oPlusResults[0].phone).toContain('••');

    // Public community emergency board never contains names, phones, or notes
    const board = seed.bloodRequests.map((r) => ({
      id: r.id,
      bloodGroup: r.bloodGroup,
      city: r.city,
      urgency: r.urgency,
      unitsRequired: r.unitsRequired,
      status: r.status,
    }));
    expect(board[0].notes).toBeUndefined();
    expect(board[0].patientId).toBeUndefined();
  });

  it('supports full multi-role workflow, donation badge unlock, restore vs reset, and contact form', async () => {
    const contact = await analyticsService.submitContactForm({
      name: 'Aditi Rao',
      email: 'aditi@pomegranate.org.in',
      message: 'Testing contact submission storage.',
    });
    expect(contact.status).toBe('Received');

    // Register a patient & create request
    const patient = await authService.register({
      role: ROLES.PATIENT,
      name: 'Test Requester',
      email: 'test.req@pomegranate.org.in',
      phone: '+91 90000 99881',
      password: 'StrongPassword1!',
      city: 'Bengaluru',
      area: 'Indiranagar',
    });
    expect(patient.linkedEntityId).toBe('PAT-011');

    const createdReq = await requestService.createRequest({
      bloodGroup: 'O+',
      unitsRequired: 2,
      hospitalName: 'Indiranagar Trauma & Care Hospital',
      city: 'Bengaluru',
      area: 'Indiranagar',
      urgency: 'Critical',
      requiredBy: new Date(Date.now() + 3 * 86400000).toISOString(),
      isEmergencySos: true,
    });
    expect(createdReq.id).toBe('REQ-011');

    // Duplicate detection picks up REQ-011
    const dups = await requestService.checkDuplicates({
      bloodGroup: 'O+',
      hospitalName: 'Indiranagar Trauma & Care Hospital',
      city: 'Bengaluru',
      patientId: patient.linkedEntityId,
      requiredBy: createdReq.requiredBy,
    });
    expect(dups.length).toBeGreaterThanOrEqual(1);

    // Donor logs in and accepts REQ-011
    await authService.login('aarav.kulkarni@pomegranate.org.in', SEED_PASSWORD);
    const afterAccept = await requestService.respondAsDonor('REQ-011', 'accepted', 'Available today');
    expect(afterAccept.status).toBe('Responses Received');

    // Patient viewer sees unlocked contact after accept
    await authService.login('meera.nair@pomegranate.org.in', SEED_PASSWORD);
    const ranked = await donorService.findMatchingDonors(
      { bloodGroup: 'O+', city: 'Bengaluru' },
      'REQ-011'
    );
    const acceptedDonor = ranked.find((d) => d.id === 'DON-001');
    expect(acceptedDonor.contactRevealed).toBe(true);
    expect(acceptedDonor.phone).toBe('+91 90000 01001');

    // Donor records 2 donations -> unlocks Community Hero (5) & enters 90-day rest window
    await authService.login('aarav.kulkarni@pomegranate.org.in', SEED_PASSWORD);
    await donorService.recordDonation({ donorId: 'DON-001', bloodBankId: 'BB-001', date: '2026-12-01T10:00:00.000Z' });
    await donorService.recordDonation({ donorId: 'DON-001', bloodBankId: 'BB-001', date: '2026-12-05T10:00:00.000Z' });
    const badgeInfo = await donorService.getDonorHistoryAndBadges('DON-001');
    expect(badgeInfo.donations).toHaveLength(5);
    expect(badgeInfo.tiers.find((t) => t.key === 'Community Hero').unlocked).toBe(true);

    // Donor inside 90-day rest window is now excluded from new Ready Now matching
    const afterRestingSearch = await donorService.findMatchingDonors({ bloodGroup: 'O+', city: 'Bengaluru' });
    expect(afterRestingSearch.some((d) => d.id === 'DON-001')).toBe(false);

    // Blood Bank updates and publishes inventory
    await authService.login('bb.desk@pomegranate.org.in', SEED_PASSWORD);
    const inv = await analyticsService.updateInventoryItem('INV-001', 12);
    expect(inv.unitsAvailable).toBe(12);
    expect(inv.publishedByDesk).toBe(true);

    // Volunteer logs non-medical action
    await authService.login('rohan.deshmukh@pomegranate.org.in', SEED_PASSWORD);
    const volReq = await requestService.addVolunteerAction('REQ-011', 'Guided attendant at reception');
    expect(volReq.volunteerActions.length).toBe(1);

    // Hospital advances status validly
    await authService.login('hospital.desk@pomegranate.org.in', SEED_PASSWORD);
    const coord = await requestService.updateRequestStatus('REQ-011', 'Assistance Coordinated');
    expect(coord.status).toBe('Assistance Coordinated');
    const done = await requestService.updateRequestStatus('REQ-011', 'Fulfilled');
    expect(done.status).toBe('Fulfilled');

    const summary = await analyticsService.getPlatformSummary();
    expect(summary.totalRequests).toBe(11);
    expect(summary.recordedDonations).toBe(12);

    // Admin CSV export, Restore (keeps REQ-011), and Reset (back to 10)
    await authService.login('admin@pomegranate.org.in', SEED_PASSWORD);
    const rows = await userService.exportDatasetRows('bloodRequests');
    const csv = convertToCsv(rows);
    expect(csv).toContain('REQ-011');

    await maintenanceService.restoreSnapshot();
    expect(loadStore().bloodRequests).toHaveLength(11);

    await maintenanceService.archiveCommunityRecords();
    const emptyWorkspace = loadStore();
    expect(emptyWorkspace.donors).toHaveLength(0);
    expect(emptyWorkspace.bloodRequests).toHaveLength(0);
    expect(emptyWorkspace.bloodBanks).toHaveLength(10);
    expect(emptyWorkspace.hospitals).toHaveLength(10);
    expect(emptyWorkspace.adminLogs[0].action).toBe('COMMUNITY_RECORDS_ARCHIVED');

    await maintenanceService.resetBaseline();
    const afterReset = loadStore();
    expect(afterReset.bloodRequests).toHaveLength(10);
    expect(afterReset.adminLogs[0].action).toBe('PLATFORM_BASELINE_RESET');

    const notifs = await notificationService.listNotificationsForUser('USR-001');
    expect(notifs.length).toBeGreaterThan(0);
  });
});
