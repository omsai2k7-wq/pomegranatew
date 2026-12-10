import { CITY_COORDINATES } from './constants.js';

const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Computes approximate great-circle distance in km between two coordinate pairs.
 */
export function haversineDistanceKm(a, b) {
  if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') {
    return null;
  }
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

export function resolveCoordinates(record) {
  if (record && typeof record.lat === 'number' && typeof record.lng === 'number') {
    return { lat: record.lat, lng: record.lng };
  }
  if (record?.city && CITY_COORDINATES[record.city]) {
    return CITY_COORDINATES[record.city];
  }
  return CITY_COORDINATES.Bengaluru;
}
