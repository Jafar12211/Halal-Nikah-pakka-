import { initializeApp } from 'firebase/app';
import { initializeFirestore, memoryLocalCache, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, setPersistence, browserSessionPersistence, signOut, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Avoid requiring browser IndexedDB persistence during application startup.
// Firestore still synchronizes with the server; this only disables the local
// persistent cache on this device/browser.
export const db = initializeFirestore(app, {
  localCache: memoryLocalCache(),
});

export const auth = getAuth(app);

// Keep authentication scoped to this browser tab/session rather than persisting
// a previous visitor's account across fresh visits. The one-time session marker
// clears any pre-existing local-persistence login after this upgrade; reloads
// within the same tab keep the current user's session.
export const authReady = setPersistence(auth, browserSessionPersistence).then(async () => {
  const sessionMarker = 'nikah_pakka_private_session_v1';
  if (!sessionStorage.getItem(sessionMarker)) {
    await signOut(auth);
    sessionStorage.setItem(sessionMarker, 'initialized');
  }
});
export const storage = getStorage(app);
export const functions = getFunctions(app, 'us-central1');

// Explicit emulator mode: ONLY enabled when import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true'
// Never automatically or silently routes live staging/production traffic to local emulators.
if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  const host = '127.0.0.1';
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 8080);
  connectStorageEmulator(storage, host, 9199);
  connectFunctionsEmulator(functions, host, 5001);
}

export default app;
