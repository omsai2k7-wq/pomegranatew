import {
  CONSERVATIVE_DONATION_INTERVAL_DAYS,
  MATCH_WEIGHTS,
  ROLES,
} from './constants.js';
import { daysBetween, isWithinRecentDonationWindow, isSameDay } from './date.js';
import { haversineDistanceKm, resolveCoordinates } from './geo.js';
import { maskEmail, maskPhone, publicDonorDisplayName } from './crypto.js';

/**
 * Preliminary ABO/Rh discovery compatibility map (NOT medical compatibility).
 * Explicitly excludes Bombay phenotype (hh), which NEVER accepts ordinary O.
 */
const PRELIMINARY_ABO_DONOR_FOR_RECIPIENT = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
  'Bombay (hh)': ['Bombay (hh)'],
};

export function evaluateDonorEligibilityStatus(donor, referenceIso = new Date().toISOString()) {
  if (!donor.consentToContact) {
    return {
      readyNow: false,
      reason: 'Donor has not opted in to discovery contact.',
      code: 'NO_CONSENT',
    };
  }
  if (!donor.available) {
    return {
      readyNow: false,
      reason: 'Donor is currently marked unavailable.',
      code: 'UNAVAILABLE',
    };
  }
  if (isWithinRecentDonationWindow(donor.lastDonationDate, referenceIso)) {
    const daysAgo = daysBetween(donor.lastDonationDate, referenceIso);
    return {
      readyNow: false,
      reason: `Donated ${daysAgo} day(s) ago (within ${CONSERVATIVE_DONATION_INTERVAL_DAYS}-day conservative resting guidance; final eligibility is decided by medical professionals).`,
      code: 'RECENT_DONATION',
    };
  }
  return {
    readyNow: true,
    reason: 'Opted-in, available, and outside conservative recent-donation window.',
    code: 'READY',
  };
}

function computeProfileCompleteness(donor) {
  const fields = [
    donor.name,
    donor.bloodGroup,
    donor.city,
    donor.area,
    donor.postalCode,
    donor.phone,
    donor.preferredContactMethod,
    donor.consentToContact ? 'yes' : '',
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * MATCH_WEIGHTS.profileCompleteness);
}

/**
 * Computes an explainable Discovery Score (0-100) for a donor against search/request criteria.
 * Note: This is strictly a discovery ranking, NOT medical compatibility.
 */
export function scoreDonorMatch(donor, criteria = {}, requestContext = null) {
  const targetBloodGroup = criteria.bloodGroup || requestContext?.bloodGroup || '';
  const targetCity = criteria.city || requestContext?.city || '';
  const targetArea = criteria.area || requestContext?.area || '';
  const targetCoords =
    criteria.lat && criteria.lng
      ? { lat: criteria.lat, lng: criteria.lng }
      : requestContext
      ? resolveCoordinates(requestContext)
      : targetCity
      ? resolveCoordinates({ city: targetCity })
      : null;

  const donorCoords = resolveCoordinates(donor);
  const distanceKm = targetCoords ? haversineDistanceKm(donorCoords, targetCoords) : null;

  // 1. Preliminary Blood Group Suitability (max 30)
  let bloodEarned = 0;
  let bloodReason = 'No blood group filter specified (neutral discovery score).';
  if (!targetBloodGroup || targetBloodGroup === 'All') {
    bloodEarned = 22;
  } else if (targetBloodGroup === 'Bombay (hh)') {
    if (donor.bloodGroup === 'Bombay (hh)') {
      bloodEarned = MATCH_WEIGHTS.bloodGroupSuitability;
      bloodReason = 'Rare Bombay (hh) profile match (specialist lab confirmation mandatory).';
    } else {
      bloodEarned = 0;
      bloodReason =
        'Ordinary ABO/Rh blood (including group O) is NEVER suitable for Bombay (hh) requests.';
    }
  } else if (donor.bloodGroup === targetBloodGroup) {
    bloodEarned = MATCH_WEIGHTS.bloodGroupSuitability;
    bloodReason = `Exact preliminary group alignment (${donor.bloodGroup}).`;
  } else {
    const allowed = PRELIMINARY_ABO_DONOR_FOR_RECIPIENT[targetBloodGroup] || [];
    if (allowed.includes(donor.bloodGroup)) {
      bloodEarned = 20;
      bloodReason = `Preliminary ABO/Rh discovery match (${donor.bloodGroup} for ${targetBloodGroup}); clinical crossmatch required.`;
    } else {
      bloodEarned = 0;
      bloodReason = `Blood group ${donor.bloodGroup} does not align with ${targetBloodGroup} filters.`;
    }
  }

  // 2. Proximity (max 30)
  let proximityEarned = 10;
  let proximityReason = `Located in ${donor.city}.`;
  if (targetCity && donor.city.toLowerCase() === targetCity.toLowerCase()) {
    if (targetArea && donor.area?.toLowerCase() === targetArea.toLowerCase()) {
      proximityEarned = MATCH_WEIGHTS.proximity;
      proximityReason = `Same area (${donor.area}, ${donor.city})${distanceKm !== null ? ` · ~${distanceKm} km` : ''}.`;
    } else if (distanceKm !== null && distanceKm <= 10) {
      proximityEarned = 27;
      proximityReason = `Same city (${donor.city}) · ~${distanceKm} km away.`;
    } else {
      proximityEarned = 24;
      proximityReason = `Same city (${donor.city})${distanceKm !== null ? ` · ~${distanceKm} km` : ''}.`;
    }
  } else if (distanceKm !== null && distanceKm <= 160) {
    proximityEarned = 14;
    proximityReason = `Nearby regional city (${donor.city}) · ~${distanceKm} km.`;
  } else if (targetCity) {
    proximityEarned = 5;
    proximityReason = `Different city (${donor.city})${distanceKm !== null ? ` · ~${distanceKm} km` : ''}.`;
  }

  // 3. Availability (max 20)
  const eligibility = evaluateDonorEligibilityStatus(donor);
  const availabilityEarned = eligibility.readyNow ? MATCH_WEIGHTS.availability : donor.available ? 6 : 0;
  const availabilityReason = eligibility.readyNow
    ? 'Marked available and outside 90-day resting guidance.'
    : eligibility.reason;

  // 4. Profile Completeness (max 10)
  const completenessEarned = computeProfileCompleteness(donor);
  const completenessReason = `Profile completeness (${completenessEarned}/${MATCH_WEIGHTS.profileCompleteness} pts).`;

  // 5. Response Status (max 10)
  const requestResp = requestContext?.donorResponses?.find((r) => r.donorId === donor.id);
  let responseEarned = Math.min(10, Math.max(2, Number(donor.responseRateScore || 7)));
  let responseReason = 'Historical community responsiveness.';
  if (requestResp?.status === 'accepted') {
    responseEarned = 10;
    responseReason = 'Donor accepted this request and consented to contact.';
  } else if (requestResp?.status === 'pending') {
    responseEarned = 7;
    responseReason = 'Request alert pending donor response.';
  } else if (requestResp?.status === 'declined') {
    responseEarned = 0;
    responseReason = 'Donor declined this specific request.';
  }

  const totalScore = Math.min(
    100,
    Math.max(0, bloodEarned + proximityEarned + availabilityEarned + completenessEarned + responseEarned)
  );

  const summaryParts = [];
  if (targetCity && donor.city.toLowerCase() === targetCity.toLowerCase()) summaryParts.push('same city');
  if (eligibility.readyNow) summaryParts.push('available donor');
  if (bloodEarned >= 20) summaryParts.push('profile matches request filters');

  const explanation = `${totalScore}% Discovery Match: ${
    summaryParts.length > 0 ? summaryParts.join(', ') : 'general registry profile'
  }. (Discovery score only — not medical compatibility.)`;

  return {
    score: totalScore,
    distanceKm,
    eligibility,
    responseStatus: requestResp?.status || 'none',
    explanation,
    factors: [
      { key: 'bloodGroup', label: 'Preliminary Group Alignment', earned: bloodEarned, max: MATCH_WEIGHTS.bloodGroupSuitability, reason: bloodReason },
      { key: 'proximity', label: 'Geographic Proximity', earned: proximityEarned, max: MATCH_WEIGHTS.proximity, reason: proximityReason },
      { key: 'availability', label: 'Availability & Resting Window', earned: availabilityEarned, max: MATCH_WEIGHTS.availability, reason: availabilityReason },
      { key: 'completeness', label: 'Profile Completeness', earned: completenessEarned, max: MATCH_WEIGHTS.profileCompleteness, reason: completenessReason },
      { key: 'response', label: 'Response Status', earned: responseEarned, max: MATCH_WEIGHTS.responseStatus, reason: responseReason },
    ],
  };
}

/**
 * Filters, ranks, and sanitizes donors for discovery results.
 * Never exposes donor phone/email unless donor consented AND accepted the specific request
 * AND the viewer has an authorized coordinating role.
 */
export function searchAndRankDonors(donors, filters = {}, requestContext = null, viewer = null) {
  const includeExcluded = Boolean(filters.includeUnavailable);
  const maxDist = filters.maxDistanceKm ? Number(filters.maxDistanceKm) : null;
  const urgencyWeight = filters.urgency === 'Critical' ? 2 : filters.urgency === 'Urgent' ? 1 : 0;

  const canViewApprovedContacts =
    viewer &&
    [ROLES.PATIENT, ROLES.HOSPITAL, ROLES.BLOOD_BANK, ROLES.ADMIN].includes(viewer.role);

  const results = [];

  for (const donor of donors) {
    // Hard privacy rule: never surface donors who did not consent to contact.
    if (!donor.consentToContact) continue;

    const match = scoreDonorMatch(donor, filters, requestContext);

    // Bombay (hh) strict safety guard: never match ordinary blood groups
    if (
      (filters.bloodGroup === 'Bombay (hh)' || requestContext?.bloodGroup === 'Bombay (hh)') &&
      donor.bloodGroup !== 'Bombay (hh)'
    ) {
      continue;
    }

    // Filter by blood group when specified (either exact or preliminary discovery)
    if (filters.bloodGroup && filters.bloodGroup !== 'All') {
      const bloodFactor = match.factors.find((f) => f.key === 'bloodGroup');
      if (!bloodFactor || bloodFactor.earned === 0) continue;
    }

    if (filters.city && filters.city !== 'All') {
      if (donor.city.toLowerCase() !== filters.city.toLowerCase()) {
        if (!maxDist || match.distanceKm === null || match.distanceKm > maxDist) {
          continue;
        }
      }
    }

    if (filters.area && filters.area.trim()) {
      const q = filters.area.trim().toLowerCase();
      if (!`${donor.area} ${donor.city}`.toLowerCase().includes(q)) continue;
    }

    if (maxDist && match.distanceKm !== null && match.distanceKm > maxDist) {
      continue;
    }

    if (filters.responseStatus && filters.responseStatus !== 'All') {
      if (match.responseStatus !== filters.responseStatus) continue;
    }

    if (filters.lastDonationStatus === 'eligible' && isWithinRecentDonationWindow(donor.lastDonationDate)) {
      continue;
    }

    if (!includeExcluded && !match.eligibility.readyNow) {
      continue;
    }

    const acceptedThisRequest = match.responseStatus === 'accepted';
    const revealContact = Boolean(acceptedThisRequest && canViewApprovedContacts);

    results.push({
      id: donor.id,
      displayName: revealContact ? donor.name : publicDonorDisplayName(donor.name, donor.id),
      bloodGroup: donor.bloodGroup,
      city: donor.city,
      area: donor.area,
      postalCode: donor.postalCode,
      lat: donor.lat,
      lng: donor.lng,
      available: donor.available,
      lastDonationDate: donor.lastDonationDate,
      preferredContactMethod: donor.preferredContactMethod,
      contactRevealed: revealContact,
      phone: revealContact ? donor.phone : maskPhone(donor.phone),
      email: revealContact ? donor.email : maskEmail(donor.email),
      matchScore: Math.min(100, match.score + (match.eligibility.readyNow ? urgencyWeight : 0)),
      distanceKm: match.distanceKm,
      eligibility: match.eligibility,
      responseStatus: match.responseStatus,
      explanation: match.explanation,
      factors: match.factors,
    });
  }

  return results.sort((a, b) => {
    if (a.eligibility.readyNow !== b.eligibility.readyNow) {
      return a.eligibility.readyNow ? -1 : 1;
    }
    return b.matchScore - a.matchScore;
  });
}

/**
 * Duplicate request detection prior to submission.
 * Compares requester, hospital, blood group, date, and city/area.
 */
export function findLikelyDuplicateRequests(existingRequests, draft) {
  const active = existingRequests.filter(
    (r) => !['Cancelled', 'Expired', 'Fulfilled'].includes(r.status)
  );

  return active
    .map((req) => {
      const reasons = [];
      let signals = 0;

      if (req.bloodGroup === draft.bloodGroup) {
        signals += 1;
        reasons.push(`Same blood group (${req.bloodGroup})`);
      }
      if (
        draft.hospitalName &&
        req.hospitalName.toLowerCase().trim() === draft.hospitalName.toLowerCase().trim()
      ) {
        signals += 1;
        reasons.push(`Same hospital (${req.hospitalName})`);
      }
      if (draft.city && req.city.toLowerCase() === draft.city.toLowerCase()) {
        signals += 1;
        reasons.push(`Same city (${req.city})`);
      }
      if (draft.patientId && req.patientId === draft.patientId) {
        signals += 1;
        reasons.push('Same requester account');
      }
      if (draft.requiredBy && isSameDay(req.requiredBy, draft.requiredBy)) {
        signals += 1;
        reasons.push('Same required-by date');
      }

      const isLikelyDuplicate =
        signals >= 3 &&
        req.bloodGroup === draft.bloodGroup &&
        draft.city &&
        req.city.toLowerCase() === draft.city.toLowerCase();

      return isLikelyDuplicate ? { request: req, reasons, signals } : null;
    })
    .filter(Boolean);
}
