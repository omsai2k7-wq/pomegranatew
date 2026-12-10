/**
 * Synchronous deterministic salted hash helper so plain-text passwords
 * are never persisted in local storage while remaining compatible with
 * browser and Node verification environments.
 */
export function hashPasswordSync(password, salt = 'pomegranate-v1-salt') {
  const input = `${salt}::${String(password || '')}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  const tail = ((h1 >>> 0) ^ (h2 >>> 0)).toString(16).padStart(8, '0');
  return `pom_h1_${combined}${tail}`;
}

export function verifyPasswordSync(password, storedHash) {
  if (!storedHash) return false;
  return hashPasswordSync(password) === storedHash;
}

export function maskPhone(phone) {
  if (!phone) return 'Protected until donor consents';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length < 4) return 'Protected';
  return `+91 ••••• •${digits.slice(-4)}`;
}

export function maskEmail(email) {
  if (!email || !email.includes('@')) return 'Protected until donor consents';
  const [local, domain] = email.split('@');
  const head = local.slice(0, 2);
  return `${head}•••@${domain}`;
}

export function publicDonorDisplayName(fullName, donorId) {
  if (!fullName) return donorId || 'Community Donor';
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length === 1) return `${parts[0][0]}. (${donorId})`;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}
