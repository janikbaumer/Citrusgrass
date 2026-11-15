import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, type Firestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig: FirebaseOptions = {
  // Falls back to a syntactically-valid placeholder so builds/SSR don't crash
  // before .env.local is filled in; real auth calls will fail with a clear
  // Firebase error until the actual project config is supplied.
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "missing-api-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
// ignoreUndefinedProperties: many forms build optional fields as
// `value || undefined` (listing details, search preferences, rental
// history/references entries, property snapshots of listings without a
// title), and Firestore otherwise rejects the whole write with
// "Unsupported field value: undefined". Note an undefined top-level key in
// updateDoc is now *skipped*, not cleared - to clear a field, write "" (see
// property.ts) or replace the whole parent map.
function createDb(): Firestore {
  try {
    return initializeFirestore(app, { ignoreUndefinedProperties: true });
  } catch {
    // Already initialized (e.g. dev hot-module reload re-running this file).
    return getFirestore(app);
  }
}

export const db = createDb();
export const storage = getStorage(app);
