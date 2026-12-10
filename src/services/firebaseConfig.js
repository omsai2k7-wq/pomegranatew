/**
 * Optional Firebase configuration detector.
 * Falls back to local browser persistence when Firebase env vars are absent.
 */
export function getFirebaseEnvConfig() {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  return {
    apiKey: env.VITE_FIREBASE_API_KEY || '',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: env.VITE_FIREBASE_APP_ID || '',
  };
}

export function isFirebaseConfigured() {
  const cfg = getFirebaseEnvConfig();
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId);
}

let cachedClients = null;

export async function getFirebaseClients() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase credentials are not configured.');
  }
  if (cachedClients) return cachedClients;

  const [{ initializeApp, getApps }, { getAuth }, { getFirestore }] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
  ]);

  const cfg = getFirebaseEnvConfig();
  const app = getApps().length ? getApps()[0] : initializeApp(cfg);
  cachedClients = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
  };
  return cachedClients;
}
